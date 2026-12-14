import { open, expect } from "../scripts/lib.mjs";

const { page, step, capture, done } = await open("cv-page");
const roles = page.locator('section[aria-labelledby="cv-experience"] > ol > li');

try {
  await step("open /cv/", async () => {
    await page.goto("/cv/");
    await page.getByRole("heading", { level: 1, name: "Panda Zeng" }).waitFor();
    const summary = await page.locator("header p").last().textContent();
    expect(summary && summary.length > 80, "summary missing");
    return { url: new globalThis.URL(page.url()).pathname, summaryChars: summary.length };
  });
  await capture("cv-top");
  await step("every role has a title, company and period", async () => {
    const list = await roles.evaluateAll((els) =>
      els.map((li) => ({ title: li.querySelector("h3")?.textContent.trim(), period: li.querySelector("h3 + p, p.tabular-nums")?.textContent.trim() })),
    );
    expect(list.length > 0, "no roles");
    expect(list.every((r) => r.title && r.period), JSON.stringify(list));
    return { roles: list.length };
  });
  await step("every role except the board seat lists highlights", async () => {
    const list = await roles.evaluateAll((els) =>
      els.map((li) => ({ title: li.querySelector("h3")?.textContent.trim(), bullets: li.querySelectorAll("ul > li").length })),
    );
    const board = list.filter((r) => r.title.startsWith("Board Supervisor"));
    const others = list.filter((r) => !r.title.startsWith("Board Supervisor"));
    expect(board.length === 1 && board[0].bullets === 0, `board: ${JSON.stringify(board)}`);
    expect(others.every((r) => r.bullets > 0), `missing: ${JSON.stringify(others.filter((r) => !r.bullets))}`);
    return { withHighlights: others.length, bullets: others.reduce((n, r) => n + r.bullets, 0) };
  });
  await step("achievements, education and skills each render", async () => {
    const counts = {};
    for (const id of ["cv-achievements", "cv-education", "cv-skills"]) {
      counts[id] = await page.locator(`section[aria-labelledby="${id}"] li, section[aria-labelledby="${id}"] h3`).count();
      expect(counts[id] > 0, `${id} empty`);
    }
    return counts;
  });
  await page.locator('section[aria-labelledby="cv-skills"]').scrollIntoViewIfNeeded();
  await capture("cv-bottom");
} finally {
  await done();
}
