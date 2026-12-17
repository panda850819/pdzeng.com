/**
 * Refresh the writing archive from public Substack and Telegram pages, verify the site, and
 * publish a content-only commit to main. Intended to run from launchd.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { assertWellFormedSnapshot } from "./check-writing-snapshot";
import { ensureDependencies, typecheck } from "./publish-deps";
import { pushMainWithRetry } from "./publish-git";

const REPO = join(import.meta.dir, "..");
const SNAPSHOTS = ["content/writing-sources.json", "content/writing-fulltext.json"];
const DRY_RUN = Bun.argv.includes("--dry-run");

const run = (command: string[], output: "inherit" | "pipe" = "inherit") => {
  const result = Bun.spawnSync(command, {
    cwd: REPO,
    stdout: output,
    stderr: output,
  });
  if (result.exitCode !== 0) {
    const detail = output === "pipe" ? result.stderr.toString().trim() : "";
    throw new Error(`${command.join(" ")} exited ${result.exitCode}${detail ? `: ${detail}` : ""}`);
  }
  return output === "pipe" ? result.stdout.toString().trim() : "";
};

const status = run(["git", "status", "--porcelain"], "pipe");
if (status && !DRY_RUN) throw new Error("Refusing to publish from a dirty worktree");

if (!DRY_RUN) {
  const branch = run(["git", "branch", "--show-current"], "pipe");
  if (branch !== "main") throw new Error(`Expected main, found ${branch || "detached HEAD"}`);
  run(["git", "pull", "--ff-only", "origin", "main"]);
  const unpublished = Number(run(["git", "rev-list", "--count", "origin/main..HEAD"], "pipe"));
  if (unpublished > 0) throw new Error(`main has ${unpublished} unpublished local commit(s)`);
}

ensureDependencies(REPO, run);

const readSnapshots = () => SNAPSHOTS.map((file) => readFileSync(join(REPO, file), "utf8"));
const restoreSnapshots = (contents: string[]) =>
  SNAPSHOTS.forEach((file, index) => writeFileSync(join(REPO, file), contents[index]));

const originalSnapshots = readSnapshots();
let staged = false;
let committed = false;

try {
  run(["bun", "scripts/sync-writing.ts"]);
  const snapshots = readSnapshots();
  snapshots.forEach(assertWellFormedSnapshot);
  const changed = snapshots.some((snapshot, index) => snapshot !== originalSnapshots[index]);

  if (changed || DRY_RUN) typecheck(run);

  if (!changed) {
    console.log(DRY_RUN ? "dry run passed; snapshot was already current" : "writing archive is already current");
  } else if (DRY_RUN) {
    console.log("dry run passed; snapshot will be restored");
  } else {
    run(["git", "add", ...SNAPSHOTS]);
    staged = true;
    run(["git", "-c", "commit.gpgsign=false", "commit", "-m", "chore: sync writing archive"]);
    committed = true;
    pushMainWithRetry(run);
    console.log("writing archive published");
  }
} catch (error) {
  if (!DRY_RUN && !staged && !committed) restoreSnapshots(originalSnapshots);
  throw error;
} finally {
  if (DRY_RUN) restoreSnapshots(originalSnapshots);
}
