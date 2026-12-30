import { email, github, socials } from "../../../../lib/site-links.ts";
import { nowByLocale } from "../../../../lib/now-data.ts";
import { open, expect } from "../scripts/lib.mjs";

const PERSONAL = ["https://www.instagram.com/panda8.19/", "https://www.threads.com/@panda8.19"];
const BRAND = "https://www.instagram.com/walkincat2020/";
const expectPlainEmail = (links, where) => {
  const mail = links.filter((l) => l.href?.startsWith("mailto:"));
  expect(mail.length === 1 && mail[0].href === "mailto:pandap.d819@gmail.com" && mail[0].rel === null && mail[0].target === null, `${where} email ${JSON.stringify(mail)}`);
  return mail[0];
};
const linksIn = (page, selector) =>
  page.locator(selector).evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href"), rel: a.getAttribute("rel"), target: a.getAttribute("target") })));

const { page, step, capture, done } = await open("identity-links", { viewport: { width: 1280, height: 900 } });
try {
  for (const path of ["/", "/en/"]) {
    await step(`${path}: header and footer list every social, Instagram and Threads included, each rel="me noreferrer" in a new tab; no WalkinCat brand account`, async () => {
      await page.goto(path);
      const header = await linksIn(page, "header.site-header ul.social a");
      const footer = await linksIn(page, "footer.foot a");
      for (const list of [header, footer]) {
        for (const { href } of socials) {
          const link = list.find((l) => l.href === href);
          expect(link && link.rel === "me noreferrer" && link.target === "_blank", `${href}: ${JSON.stringify(link)}`);
        }
      }
      const brand = await page.locator(`a[href="${BRAND}"]`).count();
      expect(brand === 0, `brand links ${brand}`);
      return { header: header.map((l) => l.href), footerPersonal: footer.filter((l) => PERSONAL.includes(l.href)).map((l) => `${l.href} ${l.rel}`) };
    });
  }
  for (const path of ["/", "/en/"]) {
    await step(`${path}: the footer has GitHub (rel="me noreferrer", new tab) and a plain mailto Email link; the header has neither`, async () => {
      await page.goto(path);
      const header = await linksIn(page, "header.site-header a");
      const footer = await linksIn(page, "footer.foot a");
      const gh = footer.find((l) => l.href === github.href);
      expect(gh && gh.rel === "me noreferrer" && gh.target === "_blank", `github ${JSON.stringify(gh)}`);
      const mail = expectPlainEmail(footer, "footer");
      expect(!header.some((l) => l.href === email.href || l.href === github.href), "email or GitHub in the header");
      return { gh, mail };
    });
  }
  await step("JSON-LD Person sameAs on / has Instagram and Threads and neither the WalkinCat brand account nor the email", async () => {
    const sameAs = await page.evaluate(() =>
      [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent)).find((n) => n["@type"] === "Person").sameAs,
    );
    for (const href of PERSONAL) expect(sameAs.includes(href), `sameAs missing ${href}`);
    expect(!sameAs.some((u) => u.includes("walkincat2020")), `sameAs ${sameAs}`);
    expect(!sameAs.some((u) => u.includes("@gmail.com")), `email in sameAs ${sameAs}`);
    return { sameAs };
  });
  await step("/llms.txt Profiles line has Instagram and Threads", async () => {
    const res = await page.request.get("/llms.txt");
    const profiles = (await res.text()).match(/^- Profiles: (.+)$/m)[1].split(" · ");
    for (const href of PERSONAL) expect(profiles.includes(href), `profiles missing ${href}`);
    expect(!profiles.some((u) => u.includes("walkincat2020")), `profiles ${profiles}`);
    return { status: res.status(), profiles };
  });
  await step("/llms.txt has one contact email line", async () => {
    const lines = (await (await page.request.get("/llms.txt")).text()).split("\n").filter((l) => l.includes("@gmail.com"));
    expect(lines.length === 1 && lines[0] === "- Contact email: pandap.d819@gmail.com", JSON.stringify(lines));
    return { line: lines[0] };
  });
  await step("/llms.txt Now line matches the availability line on /en/ and the items on /en/now/", async () => {
    const line = (await (await page.request.get("/llms.txt")).text()).match(/^- Now: (?!https:)(.+)$/m)[1];
    await page.goto("/en/");
    const availability = (await page.locator(".hero .avail").textContent()).match(/^[^.]+\./)[0].trim();
    expect(line.startsWith(availability) && /full-time, part-time or advisory/.test(line), `${line} | ${availability}`);
    await page.goto("/en/now/");
    const main = await page.locator("main").textContent();
    for (const { title } of nowByLocale.en) expect(main.includes(title) && line.includes(title), `missing ${title}`);
    return { line, availability };
  });
  for (const path of ["/about/", "/en/about/"]) {
    await step(`${path}: the contact section lists Instagram and Threads with rel="me noreferrer" and a plain mailto Email link`, async () => {
      await page.goto(path);
      const contact = page.locator('section[aria-labelledby="about-contact"]');
      const links = await linksIn(page, 'section[aria-labelledby="about-contact"] a');
      for (const { href } of socials) {
        const link = links.find((l) => l.href === href);
        expect(link && link.rel === "me noreferrer" && link.target === "_blank", `${href}: ${JSON.stringify(link)}`);
      }
      expectPlainEmail(links, "contact");
      await contact.scrollIntoViewIfNeeded();
      return { contact: links.map((l) => l.href) };
    });
    await capture(`about-contact-${path.includes("/en/") ? "en" : "zh"}`, page.locator('section[aria-labelledby="about-contact"]'));
  }
  for (const path of ["/projects/", "/en/projects/"]) {
    await step(`${path}: the WalkinCat card has the brand Instagram as its own link beside the card, not inside it`, async () => {
      await page.goto(path);
      const item = page.locator("li").filter({ has: page.locator('a.proj-tile[href="https://walkincat.org/"]') });
      const links = await item.locator("a").evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href"), rel: a.getAttribute("rel"), cls: a.className })));
      expect(JSON.stringify(links.map((l) => l.href)) === JSON.stringify(["https://walkincat.org/", BRAND]), JSON.stringify(links));
      expect(links[1].rel === "noreferrer", `brand rel ${links[1].rel}`);
      const nested = await page.locator("a a").count();
      expect(nested === 0, `nested ${nested}`);
      const box = await item.locator("a.proj-social").boundingBox();
      expect(box.height >= 44, `brand link height ${box.height}`);
      await item.scrollIntoViewIfNeeded();
      return { links, height: Math.round(box.height) };
    });
    await capture(`projects-walkincat-${path.includes("/en/") ? "en" : "zh"}`, page.locator("li").filter({ has: page.locator('a.proj-tile[href="https://walkincat.org/"]') }));
  }
  for (const [path, selector, clicks] of [["/", "footer.foot", 1], ["/en/about/", 'section[aria-labelledby="about-contact"]', 1], ["/", "footer.foot", 0]]) {
    await step(`${path}: ${clicks ? `clicking Email in ${selector}` : "clicking GitHub and 關於"} queues ${clicks} email_click with no parameters, next to one js and one config`, async () => {
      await page.goto(path);
      await page.waitForFunction(() => window.dataLayer?.length >= 2);
      await page.evaluate(() => window.addEventListener("click", (e) => e.target.closest("a[href^='mailto:'], a[target='_blank']") && e.preventDefault()));
      if (clicks) await page.locator(`${selector} a[href="${email.href}"]`).click();
      else {
        await page.locator(`${selector} a[href="${github.href}"]`).click();
        await page.locator(selector).getByRole("link", { name: "關於" }).click();
        await page.waitForURL(/\/about\/$/);
      }
      const calls = await page.evaluate(() => window.dataLayer.map((a) => Array.from(a)));
      const events = calls.filter(([command]) => command === "event");
      expect(JSON.stringify(events) === JSON.stringify(Array(clicks).fill(["event", "email_click"])), JSON.stringify(events));
      expect(calls.length === 2 + clicks && calls[0][0] === "js" && calls[1][0] === "config", JSON.stringify(calls));
      return { events, commands: calls.map(([command]) => command) };
    });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await step("/about/ at 390px: the contact links wrap inside the viewport", async () => {
    await page.goto("/about/");
    const contact = page.locator('section[aria-labelledby="about-contact"]');
    await contact.scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow <= 0, `horizontal overflow ${overflow}`);
    return { overflow };
  });
  await capture("about-contact-390", page.locator('section[aria-labelledby="about-contact"]'));
  for (const [locale, path] of [["zh", "/"], ["en", "/en/"]]) {
    await step(`${path} at 390px: the footer's GitHub and Email links are ≥44px targets, below the signature, clear of the pages list, inside the card`, async () => {
      await page.goto(path);
      await page.locator(".fcard").scrollIntoViewIfNeeded();
      const m = await page.evaluate(([mail, gh]) => {
        const rect = (el) => el.getBoundingClientRect();
        const [pages, findMe] = document.querySelectorAll(".fcols ul");
        const card = document.querySelector(".fcard");
        return {
          heights: [gh, mail].map((href) => Math.round(rect(findMe.querySelector(`a[href="${href}"]`)).height)),
          belowSignature: Math.round(rect(findMe).top - rect(document.querySelector(".fsig")).bottom),
          columnGap: Math.round(rect(findMe).left - rect(pages).right),
          cardBottomRoom: Math.round(rect(card).bottom - rect(findMe).bottom),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      }, [email.href, github.href]);
      expect(Math.min(...m.heights) >= 44 && m.belowSignature > 0 && m.columnGap > 0 && m.cardBottomRoom > 0 && m.overflow <= 0, JSON.stringify(m));
      return m;
    });
    await page.waitForFunction(() => document.querySelector(".sig-reveal")?.getAttribute("width") === "760", null, { timeout: 5000 });
    await capture(`footer-${locale}-390`, page.locator("footer.foot"));
  }
} finally {
  await done();
}
