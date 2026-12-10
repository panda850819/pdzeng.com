import { describe, expect, test } from "bun:test";

const retiredHandle = ["panda", "zeng1"].join("");

describe("X handle", () => {
  test(`no tracked file references the retired @${retiredHandle} handle`, () => {
    const result = Bun.spawnSync(["git", "grep", "-I", "-i", "-l", "-e", retiredHandle], {
      cwd: `${import.meta.dir}/..`,
      stdout: "pipe",
      stderr: "pipe",
    });

    expect(result.stderr.toString()).toBe("");
    expect(result.stdout.toString().split("\n").filter(Boolean)).toEqual([]);
    expect(result.exitCode).toBe(1);
  });
});
