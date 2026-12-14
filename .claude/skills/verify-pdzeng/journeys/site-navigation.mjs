import { open, expect } from "../scripts/lib.mjs";

const LINKS = [["隨口說", "/writing/"], ["文章", "/substack/"], ["專案", "/projects/"], ["工具", "/uses/"], ["關於", "/about/"], ["履歷", "/cv/"]];

{
  const { page, step, capture, done } = await open("site-navigation/desktop");
  const nav = page.getByRole("navigation", { name: "主選單" });
  try {
    await step("open home", async () => {
      await page.goto("/");
      await nav.waitFor();
    });
    for (const [name, path] of LINKS) {
      await step(`click ${name}`, async () => {
        await nav.getByRole("link", { name }).click();
        await page.waitForURL(`**${path}`);
        const current = await nav.getByRole("link", { name }).getAttribute("aria-current");
        expect(current === "page", `${name} aria-current=${current}`);
        return { url: new globalThis.URL(page.url()).pathname, current };
      });
    }
    await capture("desktop-current");
    await step("lockup goes home", async () => {
      await page.getByRole("link", { name: "Panda Zeng 首頁" }).click();
      await page.waitForURL((u) => u.pathname === "/");
      return { url: new globalThis.URL(page.url()).pathname };
    });
    await step("新聞 in the header and footer points to news.pdzeng.com", async () => {
      const header = await nav.getByRole("link", { name: "新聞" }).getAttribute("href");
      const footer = await page.locator("footer").getByRole("link", { name: "新聞" }).getAttribute("href");
      expect(header === "https://news.pdzeng.com/" && footer === header, `header ${header} footer ${footer}`);
      return { header, footer };
    });
    await step("direct load /cv/ marks 履歷", async () => {
      await page.goto("/cv/");
      expect((await nav.getByRole("link", { name: "履歷" }).getAttribute("aria-current")) === "page", "no aria-current after direct load");
    });
  } finally {
    await done();
  }
}

{
  const { page, step, capture, done } = await open("site-navigation/mobile", { viewport: { width: 390, height: 844 } });
  const btn = page.getByRole("button", { name: "開啟選單" });
  const sheet = page.getByRole("dialog", { name: "選單" });
  try {
    await step("open /about/ at 390px: desktop nav hidden", async () => {
      await page.goto("/about/");
      await btn.waitFor();
      expect(!(await page.getByRole("navigation", { name: "主選單" }).isVisible()), "desktop nav visible on mobile");
    });
    await step("tap 開啟選單 opens the sheet with focus on 隨口說", async () => {
      await btn.click();
      await sheet.waitFor();
      const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
      expect((await btn.getAttribute("aria-expanded")) === "true", "aria-expanded not true");
      expect(focused === "隨口說", `focus on ${focused}`);
      return { expanded: "true", focused };
    });
    await capture("mobile-open");
    await step("Tab from the last item wraps to the first", async () => {
      const count = await sheet.locator("a[href], button").count();
      for (let i = 0; i < count; i++) await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => document.getElementById("mnav").contains(document.activeElement));
      expect(inside, "focus left the sheet");
      return { tabs: count, inside };
    });
    await step("Esc closes and returns focus to the menu button", async () => {
      await page.keyboard.press("Escape");
      await sheet.waitFor({ state: "hidden" });
      const focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
      expect(focused === "開啟選單", `focus on ${focused}`);
      return { focused };
    });
    await capture("mobile-closed");
    await step("reopen and choose 履歷", async () => {
      await btn.click();
      await sheet.getByRole("link", { name: "履歷" }).click();
      await page.waitForURL("**/cv/");
      await sheet.waitFor({ state: "hidden" });
      return { url: new globalThis.URL(page.url()).pathname };
    });
  } finally {
    await done();
  }
}

for (const reducedMotion of ["no-preference", "reduce"]) {
  const { page, step, done } = await open(`site-navigation/page-enter-${reducedMotion}`);
  const enter = () =>
    page.evaluate(() => {
      const el = document.querySelector(".page-enter");
      const style = getComputedStyle(el);
      return { animation: style.animationName, duration: style.animationDuration, transform: style.transform, running: el.getAnimations().length };
    });
  try {
    await page.emulateMedia({ reducedMotion });
    await step(`prefers-reduced-motion: ${reducedMotion}, direct load /`, async () => {
      await page.goto("/");
      const r = await enter();
      if (reducedMotion === "reduce") expect(r.animation === "none" && r.running === 0 && r.transform === "none", JSON.stringify(r));
      else expect(r.animation === "page-enter" && r.duration === "0.4s", JSON.stringify(r));
      return r;
    });
    await step(`prefers-reduced-motion: ${reducedMotion}, client navigation to /about/`, async () => {
      await page.getByRole("navigation", { name: "主選單" }).getByRole("link", { name: "關於" }).click();
      await page.waitForURL("**/about/");
      const r = await enter();
      if (reducedMotion === "reduce") expect(r.animation === "none" && r.running === 0 && r.transform === "none", JSON.stringify(r));
      else expect(r.animation === "page-enter", JSON.stringify(r));
      return r;
    });
  } finally {
    await done();
  }
}
