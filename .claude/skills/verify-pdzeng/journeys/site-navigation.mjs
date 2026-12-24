import { SUBSTACK_SUBSCRIBE } from "../../../../lib/site-links.ts";
import { open, expect } from "../scripts/lib.mjs";

const LINKS = [["寫作", "/substack/"], ["關於", "/about/"], ["合作方式", "/work-with-me/"], ["Side Projects", "/projects/"]];
const FOOTER = ["首頁", "寫作", "關於", "合作方式", "Side Projects", "新聞", "工具", "履歷"];

{
  const { page, step, capture, done } = await open("site-navigation/desktop");
  const nav = page.getByRole("navigation", { name: "主選單" });
  const footerPages = () =>
    page.locator("footer .fcols ul").first().locator("a").evaluateAll((els) =>
      els.map((a) => {
        const c = a.cloneNode(true);
        c.querySelectorAll(".sr-only, [aria-hidden='true']").forEach((n) => n.remove());
        return { name: c.textContent.trim(), href: a.getAttribute("href") };
      }),
    );
  try {
    await step("open home: header lists 寫作, 關於, 合作方式, Side Projects, 新聞 and nothing else", async () => {
      await page.goto("/");
      await nav.waitFor();
      const names = await nav.getByRole("link").evaluateAll((els) => els.map((a) => a.getAttribute("aria-label") ?? a.firstChild.textContent));
      expect(JSON.stringify(names) === JSON.stringify(["寫作", "關於", "合作方式", "Side Projects", "新聞"]), JSON.stringify(names));
      return { names };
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
    await step("寫作 tabs: 文章 is first; clicking 隨口說 keeps 寫作 current in the header", async () => {
      await page.goto("/substack/");
      const tabs = page.getByRole("navigation", { name: "寫作分頁" });
      const names = await tabs.getByRole("link").allTextContents();
      expect(JSON.stringify(names) === JSON.stringify(["文章", "隨口說"]), JSON.stringify(names));
      await tabs.getByRole("link", { name: "隨口說" }).click();
      await page.waitForURL("**/writing/");
      const tab = await tabs.getByRole("link", { name: "隨口說" }).getAttribute("aria-current");
      const header = await nav.getByRole("link", { name: "寫作" }).getAttribute("aria-current");
      expect(tab === "page" && header === "page", `tab ${tab} header ${header}`);
      return { tabs: names, tabCurrent: tab, headerCurrent: header };
    });
    await capture("desktop-writing-tabs");
    await step("the four writing pages have their own title and description", async () => {
      const seen = [];
      for (const path of ["/substack/", "/writing/", "/en/substack/", "/en/writing/"]) {
        await page.goto(path);
        const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
        expect(canonical === `https://pdzeng.com${path}`, `canonical ${canonical}`);
        seen.push({ path, title: await page.title(), description: await page.locator('meta[name="description"]').getAttribute("content") });
      }
      for (const key of ["title", "description"]) expect(new Set(seen.map((s) => s[key])).size === 4, JSON.stringify(seen));
      return { seen };
    });
    for (const [path, name] of [["/substack/", /^到 Substack 訂閱 →/], ["/en/substack/", /^Subscribe on Substack →/]]) {
      await step(`${path}: clicking the subscribe link and the footer Newsletter link opens the Substack subscribe page (stubbed)`, async () => {
        await page.context().route(/^https:\/\/pdzeng\.substack\.com\//, (route) => route.fulfill({ status: 200, contentType: "text/html", body: "stub" }));
        await page.goto(path);
        const opened = [];
        for (const link of [page.locator("main").getByRole("link", { name }), page.locator("footer").getByRole("link", { name: /^Newsletter/ })]) {
          const popup = page.waitForEvent("popup");
          await link.click();
          const tab = await popup;
          await tab.waitForURL(SUBSTACK_SUBSCRIBE);
          opened.push(tab.url());
          await tab.close();
        }
        return { opened };
      });
      await capture(`desktop-subscribe-${path.startsWith("/en/") ? "en" : "zh"}`);
    }
    await page.goto("/writing/");
    await step("lockup goes home", async () => {
      await page.getByRole("link", { name: "Panda Zeng 首頁" }).click();
      await page.waitForURL((u) => u.pathname === "/");
      return { url: new globalThis.URL(page.url()).pathname };
    });
    await step("新聞 opens news.pdzeng.com in a new tab and says so to screen readers", async () => {
      const link = nav.getByRole("link", { name: /^新聞\s*（開新分頁）$/ });
      const header = { href: await link.getAttribute("href"), target: await link.getAttribute("target") };
      const footer = await page.locator("footer").getByRole("link", { name: /^新聞\s*（開新分頁）$/ }).getAttribute("href");
      expect(header.href === "https://news.pdzeng.com/" && header.target === "_blank" && footer === header.href, JSON.stringify({ header, footer }));
      return { header, footer };
    });
    await step("footer lists the header's items with the same names and links, plus 首頁, 工具, 履歷", async () => {
      const items = await footerPages();
      expect(JSON.stringify(items.map((i) => i.name)) === JSON.stringify(FOOTER), JSON.stringify(items));
      const headerHrefs = Object.fromEntries(await nav.getByRole("link").evaluateAll((els) => els.map((a) => [a.firstChild.textContent, a.getAttribute("href")])));
      for (const i of items) if (headerHrefs[i.name]) expect(headerHrefs[i.name] === i.href, `${i.name}: header ${headerHrefs[i.name]} footer ${i.href}`);
      return { footer: items.map((i) => `${i.name} ${i.href}`) };
    });
    await step("header and footer CTAs are the same 預約聊聊 → Calendly", async () => {
      const ctas = await page.locator("a.cta").evaluateAll((els) => els.filter((a) => a.checkVisibility()).map((a) => `${a.firstChild.textContent} ${a.href}`));
      expect(ctas.length === 2 && ctas.every((c) => c === "預約聊聊 https://calendly.com/pdzeng/meetings"), JSON.stringify(ctas));
      return { ctas };
    });
    await step("direct load /cv/ marks 關於 (the CV lives under it)", async () => {
      await page.goto("/cv/");
      const current = await nav.locator('[aria-current="page"]').allTextContents();
      expect(JSON.stringify(current) === JSON.stringify(["關於"]), JSON.stringify(current));
      return { current };
    });
  } finally {
    await done();
  }
}

{
  const { page, step, capture, done } = await open("site-navigation/language");
  try {
    for (const [zh, en] of [["/", "/en/"], ["/about/", "/en/about/"], ["/projects/", "/en/projects/"], ["/substack/", "/en/substack/"], ["/writing/", "/en/writing/"], ["/uses/", "/en/uses/"]]) {
      await step(`EN on ${zh} opens ${en} in English, 中 comes back`, async () => {
        await page.goto(zh);
        await page.getByRole("link", { name: /^EN\s*（切換到英文版）$/ }).click();
        await page.waitForURL((u) => u.pathname === en);
        const htmlLang = await page.evaluate(() => document.documentElement.lang);
        const nav = await page.getByRole("navigation", { name: "Main" }).getByRole("link").evaluateAll((els) => els.map((a) => a.firstChild.textContent));
        expect(htmlLang === "en", `html lang ${htmlLang}`);
        expect(JSON.stringify(nav) === JSON.stringify(["Writing", "About", "Work with me", "Side projects", "News"]), JSON.stringify(nav));
        const hreflang = await page.locator('link[rel="alternate"][hreflang="zh-Hant"]').getAttribute("href");
        expect(hreflang === `https://pdzeng.com${zh}`, `hreflang ${hreflang}`);
        if (en === "/en/") await capture("en-home");
        await page.getByRole("link", { name: /^中\s*\(switch to Chinese\)$/ }).click();
        await page.waitForURL((u) => u.pathname === zh);
        return { en, htmlLang, nav, hreflangZh: hreflang, back: new globalThis.URL(page.url()).pathname };
      });
    }
  } finally {
    await done();
  }
}

{
  const { page, step, capture, done } = await open("site-navigation/mobile", { viewport: { width: 390, height: 844 } });
  const btn = page.getByRole("button", { name: "開啟選單" });
  const sheet = page.getByRole("dialog", { name: "選單" });
  try {
    await step("open /about/ at 390px: desktop nav hidden, CTA, EN, 亮暗 and menu fit in the bar", async () => {
      await page.goto("/about/");
      await btn.waitFor();
      expect(!(await page.getByRole("navigation", { name: "主選單" }).isVisible()), "desktop nav visible on mobile");
      const right = await page.locator(".topright").evaluate((el) => Math.round(el.getBoundingClientRect().right));
      const lockup = await page.locator(".lockup").evaluate((el) => Math.round(el.getBoundingClientRect().right));
      const left = await page.locator(".topright").evaluate((el) => Math.round(el.getBoundingClientRect().left));
      expect(right <= 390 && left > lockup, `topright ${left}–${right}, lockup ends ${lockup}`);
      return { topright: [left, right], lockupRight: lockup };
    });
    await step("tap 開啟選單 opens the sheet with focus on 寫作", async () => {
      await btn.click();
      await sheet.waitFor();
      const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
      expect((await btn.getAttribute("aria-expanded")) === "true", "aria-expanded not true");
      expect(focused === "寫作", `focus on ${focused}`);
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
    await step("reopen and choose Side Projects", async () => {
      await btn.click();
      await sheet.getByRole("link", { name: "Side Projects" }).click();
      await page.waitForURL("**/projects/");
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
      else expect(r.animation === "page-enter" && r.duration === "0.32s", JSON.stringify(r));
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
