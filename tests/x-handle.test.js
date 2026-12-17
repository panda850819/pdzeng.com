import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const repoRoot = `${import.meta.dir}/..`;
const currentHandle = "pdzeng";
const retiredHandle = ["panda", "zeng1"].join("");

const syncedThirdPartyContent = ["content/writing-sources.json", "content/writing-fulltext.json", "content/writing/"];

const ownedSurfaces = [
  "scripts/sync-writing.ts",
  "lib/site-links.ts",
  "app/layout.tsx",
  "app/",
  "components/",
  "lib/llms.ts",
  "README.md",
  "scripts/",
];

const git = (args) => {
  const result = Bun.spawnSync(["git", ...args], { cwd: repoRoot, stdout: "pipe", stderr: "pipe" });
  return {
    exitCode: result.exitCode,
    stdout: result.stdout.toString().split("\n").filter(Boolean),
    stderr: result.stderr.toString(),
  };
};

const excludeSynced = syncedThirdPartyContent.map((path) => `:(exclude)${path}`);

const filesMentioning = (fixedString) =>
  git(["grep", "-I", "-i", "-l", "-F", "-e", fixedString, "--", ".", ...excludeSynced]);

describe("X handle", () => {
  test(`sync-writing X_HANDLE is "${currentHandle}"`, () => {
    const source = readFileSync(`${repoRoot}/scripts/sync-writing.ts`, "utf8");
    const declared = source.match(/^const X_HANDLE = "([^"]*)";$/m);

    expect(declared?.[1]).toBe(currentHandle);
  });

  test("every owned surface is tracked and inside the scan", () => {
    for (const path of ownedSurfaces) {
      expect(syncedThirdPartyContent.some((synced) => path.startsWith(synced))).toBe(false);
      expect(git(["ls-files", "--", path]).stdout.length).toBeGreaterThan(0);
    }
  });

  test(`no owned file references the retired @${retiredHandle} handle`, () => {
    const result = filesMentioning(retiredHandle);

    expect(result.stderr).toBe("");
    expect(result.stdout).toEqual([]);
    expect(result.exitCode).toBe(1);
  });

  test(`no owned file links to x.com or twitter.com/${retiredHandle}`, () => {
    for (const host of ["x.com", "twitter.com"]) {
      const result = filesMentioning(`${host}/${retiredHandle}`);

      expect(result.stderr).toBe("");
      expect(result.stdout).toEqual([]);
      expect(result.exitCode).toBe(1);
    }
  });
});
