import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PDZ = new URL("../.claude/skills/verify-pdzeng/scripts/pdz", import.meta.url).pathname;
const PAGE = '<script src="/_next/static/-abc123/_buildManifest.js"></script><p>"buildId":"Xyz_789"</p>';

const run = (script, id) =>
  Bun.spawnSync(["bash", "-c", script, "bash", id], { stdin: new TextEncoder().encode(PAGE) }).exitCode;
const servesBuild = (id) => run(`source "${PDZ}"; serves_build "$1"`, id);
const plainGrep = (id) => run('grep -q "$1"', id);

describe("pdz serves_build", () => {
  test("matches a build id that starts with -", () => {
    expect(servesBuild("-abc123")).toBe(0);
  });

  test("plain grep -q treats a leading - as an option and fails", () => {
    expect(plainGrep("-abc123")).not.toBe(0);
  });

  test("matches an ordinary build id", () => {
    expect(servesBuild("Xyz_789")).toBe(0);
  });

  test("rejects an id the page does not serve", () => {
    expect(servesBuild("-zzz999")).toBe(1);
    expect(servesBuild("Nope_000")).toBe(1);
  });

  test("matches regex metacharacters literally", () => {
    expect(servesBuild("Xyz.789")).toBe(1);
  });

  test("sourcing defines helpers without running a command", () => {
    const r = Bun.spawnSync(["bash", "-c", `source "${PDZ}" && type -t serves_build`]);
    expect(r.exitCode).toBe(0);
    expect(r.stdout.toString().trim()).toBe("function");
  });
});

const deadPid = () => {
  const p = Bun.spawnSync(["true"]);
  return p.pid;
};

const serve = (body, status = 200) => Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response(body, { status }) });

describe("pdz instance_down", () => {
  const down = async (pid, url, buildId) => {
    const child = Bun.spawn(["bash", "-c", `source "${PDZ}"; PID="$1" URL="$2" BUILD_ID="$3"; instance_down`, "bash", String(pid), url, buildId]);
    const [code, out] = await Promise.all([child.exited, new Response(child.stdout).text()]);
    return { code, out: out.trim() };
  };

  test("reports a gone wrangler pid", async () => {
    const pid = deadPid();
    expect(await down(pid, "http://127.0.0.1:9", "-abc123")).toEqual({ code: 0, out: `wrangler pid ${pid} gone` });
  });

  test("reports a home page that does not serve the build", async () => {
    const server = serve(PAGE);
    const url = `http://127.0.0.1:${server.port}`;
    const r = await down(process.pid, url, "-other1");
    server.stop(true);
    expect(r).toEqual({ code: 0, out: `GET ${url}/ does not serve build -other1` });
  });

  test("passes a live instance serving the build", async () => {
    const server = serve(PAGE);
    const r = await down(process.pid, `http://127.0.0.1:${server.port}`, "-abc123");
    server.stop(true);
    expect(r).toEqual({ code: 1, out: "" });
  });
});

describe("verify-pdzeng health", async () => {
  const { pidGone, homeProblem, watchInstance } = await import("../.claude/skills/verify-pdzeng/scripts/health.mjs");

  test("pidGone is null for a live pid and names a gone one", () => {
    expect(pidGone(process.pid)).toBeNull();
    const pid = deadPid();
    expect(pidGone(pid)).toBe(`wrangler pid ${pid} gone`);
  });

  test("homeProblem accepts the build and names each failure", async () => {
    const ok = serve(PAGE);
    const broken = serve("", 500);
    const url = (s) => `http://127.0.0.1:${s.port}`;
    expect(await homeProblem(url(ok), "-abc123")).toBeNull();
    expect(await homeProblem(url(ok), "-other1")).toBe("GET / does not serve build -other1");
    expect(await homeProblem(url(broken), "-abc123")).toBe("GET / answered 500");
    ok.stop(true);
    broken.stop(true);
    expect(await homeProblem(url(ok), "-abc123", 1000)).toStartWith("GET / failed:");
  });

  test("watchInstance reports a gone pid on its first tick and stops", async () => {
    const pid = deadPid();
    const reasons = [];
    const started = Date.now();
    await new Promise((resolve) => {
      watchInstance({ pid, url: "http://127.0.0.1:9", buildId: "x", intervalMs: 20, onDown: (r) => (reasons.push(r), resolve()) });
    });
    await Bun.sleep(100);
    expect(reasons).toEqual([`wrangler pid ${pid} gone`]);
    expect(Date.now() - started).toBeLessThan(1000);
  });

  test("watchInstance needs consecutive HTTP failures before reporting", async () => {
    let calls = 0;
    const flaky = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response((calls += 1) === 1 ? "" : PAGE, { status: calls === 1 ? 500 : 200 }) });
    const reasons = [];
    const stop = watchInstance({ pid: process.pid, url: `http://127.0.0.1:${flaky.port}`, buildId: "-abc123", intervalMs: 20, onDown: (r) => reasons.push(r) });
    await Bun.sleep(200);
    stop();
    flaky.stop(true);
    expect(calls).toBeGreaterThan(2);
    expect(reasons).toEqual([]);
  });

  test("watchInstance reports a home page that keeps failing", async () => {
    const broken = serve("", 503);
    const reason = await new Promise((resolve) => {
      watchInstance({ pid: process.pid, url: `http://127.0.0.1:${broken.port}`, buildId: "-abc123", intervalMs: 20, onDown: resolve });
    });
    broken.stop(true);
    expect(reason).toBe("GET / answered 503");
  });
});

describe("pdz run_bounded", () => {
  const bounded = async (limit, script) => {
    const child = Bun.spawn(["bash", "-c", `source "${PDZ}"; set +e; run_bounded "$1" "journey slow.mjs" bash -c "$2"; echo "exit=$?"`, "bash", String(limit), script], {
      stdout: "pipe",
      stderr: "pipe",
    });
    const [out, err] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
    return { out: out.trim(), err: err.trim() };
  };
  const alive = (pid) => {
    try {
      process.kill(pid, 0);
      return true;
    } catch {
      return false;
    }
  };

  test("passes a command that finishes in time through, with its output and exit status", async () => {
    expect(await bounded(5, "echo hi; exit 3")).toEqual({ out: "hi\nexit=3", err: "" });
  });

  test.each([
    ["exits on SIGTERM", ""],
    ["ignores SIGTERM", "trap '' TERM; "],
  ])("kills a command that outlives the limit and %s, its children too, and returns 124 with the elapsed time", async (_, setup) => {
    const pidFile = join(mkdtempSync(join(tmpdir(), "pdz-bounded-")), "child.pid");
    const started = Date.now();
    const r = await bounded(1, `${setup}sleep 60 & echo $! > "${pidFile}"; wait`);
    const elapsed = Date.now() - started;
    expect(r.out).toBe("exit=124");
    const [, reported] = r.err.match(/^FAIL journey slow\.mjs timed out after (\d+\.\d)s \(limit 1s\); killed its process tree \(set PDZ_JOURNEY_TIMEOUT=<seconds> to change the limit\)$/);
    expect(Math.abs(Number(reported) * 1000 - elapsed)).toBeLessThan(1000);
    expect(elapsed).toBeGreaterThanOrEqual(1000);
    expect(elapsed).toBeLessThan(4000);
    const child = Number(readFileSync(pidFile, "utf8"));
    for (let i = 0; i < 20 && alive(child); i += 1) await Bun.sleep(50);
    expect(alive(child)).toBe(false);
  });
});

describe("pdz journey", () => {
  const FIXTURE = new URL("./fixtures/child-pipes-after-gc.mjs", import.meta.url).pathname;
  const output = async (child) => ({ code: await child.exited, out: (await new Response(child.stdout).text()).trim() });

  test("keeps a live child's pipes open even when the first bun on PATH cuts them at GC", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pdz-journey-"));
    writeFileSync(join(dir, "package.json"), "{}");
    await Bun.spawn([process.execPath, "add", "bun@1.3.14"], { cwd: dir, stdout: "ignore", stderr: "ignore" }).exited;
    const defectiveBin = join(dir, "node_modules", ".bin");
    expect(await output(Bun.spawn([join(defectiveBin, "bun"), FIXTURE]))).toEqual({ code: 1, out: "live child answered nothing" });

    const server = serve(PAGE);
    mkdirSync(join(dir, "run"));
    writeFileSync(join(dir, "run", "state"), `PID=${process.pid}\nURL=http://127.0.0.1:${server.port}\nBUILD_ID=-abc123\nEVIDENCE=${dir}\n`);
    const journey = Bun.spawn(["bash", "-c", `source "${PDZ}"; RUNS="$1"; cmd_journey "$2" run`, "bash", dir, FIXTURE], {
      env: { ...process.env, PATH: `${defectiveBin}:${process.env.PATH}` },
    });
    const result = await output(journey);
    server.stop(true);
    rmSync(dir, { recursive: true });
    expect(result).toEqual({ code: 0, out: "live child answered ping" });
  }, 60_000);
});

describe("pdz playwright on an empty cache", () => {
  const FAKE_BUN = `#!/bin/bash
echo "$*" >> "$INSTALLS"
sleep "$INSTALL_S"
mkdir -p node_modules/.bin node_modules/playwright-core
for package in "$@"; do
  if [[ "$package" == bun@* ]]; then printf '#!/bin/sh\\necho %s\\n' "\${package#bun@}" > node_modules/.bin/bun; fi
done
chmod +x node_modules/.bin/bun
`;
  const emptyCache = () => {
    const dir = mkdtempSync(join(tmpdir(), "pdz-cache-"));
    mkdirSync(join(dir, "bin"));
    writeFileSync(join(dir, "bin", "bun"), FAKE_BUN, { mode: 0o755 });
    return dir;
  };
  const playwright = (dir, installSeconds) =>
    Bun.spawn(["bash", PDZ, "playwright"], {
      env: { ...process.env, XDG_CACHE_HOME: dir, PATH: `${dir}/bin:${process.env.PATH}`, INSTALLS: `${dir}/installs`, INSTALL_S: String(installSeconds) },
      detached: true,
    });
  const result = async (child) => ({ code: await child.exited, playwrightInstalled: existsSync((await new Response(child.stdout).text()).trim()) });
  const killGroup = async (pid) => {
    try {
      for (;;) {
        process.kill(-pid, "SIGKILL");
        await Bun.sleep(10);
      }
    } catch {
      return;
    }
  };
  const installs = (dir) => readFileSync(join(dir, "installs"), "utf8").trim().split("\n");
  const runtimeDirs = (dir) => readdirSync(join(dir, "verify-pdzeng"), { withFileTypes: true }).filter((entry) => entry.isDirectory());

  test("installs once for calls that start together, and all of them get the finished runtime", async () => {
    const dir = emptyCache();
    const results = await Promise.all(Array.from({ length: 4 }, () => result(playwright(dir, 0.5))));
    expect(results).toEqual(Array(4).fill({ code: 0, playwrightInstalled: true }));
    expect(installs(dir)).toHaveLength(1);
    expect(runtimeDirs(dir)).toHaveLength(1);
    rmSync(dir, { recursive: true });
  });

  test("installs again after an install was killed, and keeps no partial copy", async () => {
    const dir = emptyCache();
    const killed = playwright(dir, 60);
    while (!existsSync(join(dir, "installs"))) await Bun.sleep(20);
    await killGroup(killed.pid);
    expect(await result(playwright(dir, 0))).toEqual({ code: 0, playwrightInstalled: true });
    expect(runtimeDirs(dir)).toHaveLength(1);
    rmSync(dir, { recursive: true });
  });
});
