import { socials } from "../../../../lib/site-links.ts";
import { nowByLocale } from "../../../../lib/now-data.ts";
import { open, expect } from "../scripts/lib.mjs";

const PERSONAL = ["https://www.instagram.com/panda8.19/", "https://www.threads.com/@panda8.19"];
const BRAND = "https://www.instagram.com/walkincat2020/";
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
  await step("JSON-LD Person sameAs on / has Instagram and Threads and not the WalkinCat brand account", async () => {
    const sameAs = await page.evaluate(() =>
      [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent)).find((n) => n["@type"] === "Person").sameAs,
    );
    for (const href of PERSONAL) expect(sameAs.includes(href), `sameAs missing ${href}`);
    expect(!sameAs.some((u) => u.includes("walkincat2020")), `sameAs ${sameAs}`);
    return { sameAs };
  });
  await step("/llms.txt Profiles line has Instagram and Threads", async () => {
    const res = await page.request.get("/llms.txt");
    const profiles = (await res.text()).match(/^- Profiles: (.+)$/m)[1].split(" · ");
    for (const href of PERSONAL) expect(profiles.includes(href), `profiles missing ${href}`);
    expect(!profiles.some((u) => u.includes("walkincat2020")), `profiles ${profiles}`);
    return { status: res.status(), profiles };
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
    await step(`${path}: the contact section lists Instagram and Threads with rel="me noreferrer"`, async () => {
      await page.goto(path);
      const contact = page.locator('section[aria-labelledby="about-contact"]');
      const links = await linksIn(page, 'section[aria-labelledby="about-contact"] a');
      for (const { href } of socials) {
        const link = links.find((l) => l.href === href);
        expect(link && link.rel === "me noreferrer" && link.target === "_blank", `${href}: ${JSON.stringify(link)}`);
      }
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
} finally {
  await done();
}
