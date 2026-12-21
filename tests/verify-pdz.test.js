import { describe, expect, test } from "bun:test";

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
