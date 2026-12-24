import { open, expect } from "../scripts/lib.mjs";

const faqState = (page) =>
  page.locator(".faq details").evaluateAll((els) =>
    els.map((d) => ({ q: d.querySelector("summary").textContent, open: d.open, paras: d.querySelectorAll("p").length })),
  );

for (const [label, viewport] of [["desktop", { width: 1280, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  const { page, step, capture, done } = await open(`work-with-me-${label}`, { viewport });
  try {
    await step(`${label}: /work-with-me/ shows six questions, only the first open`, async () => {
      await page.goto("/work-with-me/");
      const h1 = await page.locator("h1").textContent();
      const faqs = await faqState(page);
      expect(h1.startsWith("合作方式"), h1);
      expect(faqs.length === 6 && faqs.map((f) => f.open).join() === "true,false,false,false,false,false", JSON.stringify(faqs));
      return { h1, faqs };
    });
    await capture("01-first-open");
    await step(`${label}: clicking 費用怎麼算？ opens it and closes the first`, async () => {
      await page.locator(".faq summary", { hasText: "費用怎麼算？" }).click();
      const faqs = await faqState(page);
      expect(faqs.filter((f) => f.open).map((f) => f.q).join() === "費用怎麼算？", JSON.stringify(faqs));
      const body = await page.locator(".faq details[open] p").allTextContents();
      expect(body.length === 2 && !body.join("").includes("待確認"), JSON.stringify(body));
      return { open: faqs.filter((f) => f.open).map((f) => f.q), body };
    });
    await capture("02-cost-open");
    await step(`${label}: every answer is one or two paragraphs; the page ends with a Calendly link; no overflow`, async () => {
      const faqs = await faqState(page);
      const cta = await page.locator(".faq-cta-action a").getAttribute("href");
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(faqs.every((f) => f.paras >= 1 && f.paras <= 2), JSON.stringify(faqs));
      expect(cta === "https://calendly.com/pdzeng/meetings", cta);
      expect(scrollWidth <= viewport.width, `scrollWidth ${scrollWidth}`);
      return { paras: faqs.map((f) => f.paras), cta, scrollWidth };
    });
  } finally {
    await done();
  }
}

{
  const { page, step, capture, done } = await open("work-with-me-en");
  try {
    await step("the EN switch on /work-with-me/ goes to /en/work-with-me/ with the same six questions", async () => {
      await page.goto("/work-with-me/");
      await page.locator("a.lang-btn").click();
      await page.waitForURL(/\/en\/work-with-me\/$/);
      const h1 = await page.locator("h1").textContent();
      const faqs = await faqState(page);
      expect(h1.startsWith("Work with me") && faqs.length === 6, JSON.stringify({ h1, faqs }));
      return { url: new globalThis.URL(page.url()).pathname, h1, questions: faqs.map((f) => f.q) };
    });
    await capture("01-en");
  } finally {
    await done();
  }
}
