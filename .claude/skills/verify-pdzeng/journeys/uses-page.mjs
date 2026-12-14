import { open, expect } from "../scripts/lib.mjs";

const { page, step, capture, done } = await open("uses-page");
const tiles = page.locator(".uses-tile");

try {
  await step("open /uses/ from the footer (工具 left the header)", async () => {
    await page.goto("/");
    expect((await page.getByRole("navigation", { name: "主選單" }).getByRole("link", { name: "工具" }).count()) === 0, "工具 still in the header");
    await page.locator("footer").getByRole("link", { name: "工具", exact: true }).click();
    await page.waitForURL("**/uses/");
    await page.getByRole("heading", { level: 1, name: "Uses" }).waitFor();
    return { url: new globalThis.URL(page.url()).pathname };
  });
  await capture("uses-top");
  await step("every section has a heading and at least one tile", async () => {
    const sections = await page.locator("section.uses-sec").evaluateAll((els) =>
      els.map((s) => ({ title: s.querySelector("h2")?.textContent, tiles: s.querySelectorAll(".uses-tile").length })),
    );
    expect(sections.length > 0, "no sections");
    expect(sections.every((s) => s.title && s.tiles > 0), JSON.stringify(sections));
    return { sections };
  });
  await step("every tile has a name and a use line", async () => {
    const bad = await tiles.evaluateAll((els) =>
      els.filter((t) => !t.querySelector(".uses-name")?.textContent.trim() || !t.querySelector(".uses-use")?.textContent.trim()).length,
    );
    expect(bad === 0, `${bad} tiles missing text`);
    return { tiles: await tiles.count() };
  });
  await step("linked tiles open the vendor in a new tab and their icons load", async () => {
    await page.evaluate(async () => {
      for (const img of document.querySelectorAll(".uses-icon")) {
        img.loading = "eager";
        if (img.complete) continue;
        await new Promise((r) => {
          img.addEventListener("load", r, { once: true });
          img.addEventListener("error", r, { once: true });
        });
      }
    });
    const links = await page.locator("a.uses-link").evaluateAll((els) =>
      els.map((a) => {
        const img = a.querySelector("img.uses-icon");
        return { href: a.href, target: a.target, rel: a.rel, icon: img?.getAttribute("src"), loaded: !!img && img.naturalWidth > 0 };
      }),
    );
    const bad = links.filter((l) => !l.href.startsWith("https://") || l.target !== "_blank" || !l.rel.includes("noreferrer") || !l.loaded);
    expect(links.length > 0, "no linked tiles");
    expect(bad.length === 0, `bad links: ${JSON.stringify(bad.slice(0, 3))}`);
    return { linked: links.length, brokenIcons: 0 };
  });
  await page.locator("section.uses-sec").last().scrollIntoViewIfNeeded();
  await capture("uses-bottom");
} finally {
  await done();
}
