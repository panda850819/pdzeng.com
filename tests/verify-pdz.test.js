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
