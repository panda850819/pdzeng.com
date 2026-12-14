import { open, expect } from "../scripts/lib.mjs";

const { page, step, capture, done } = await open("theme-toggle", { colorScheme: "dark" });
const theme = () => page.evaluate(() => document.documentElement.dataset.theme ?? "(system)");
const bg = async () => {
  let prev = "";
  for (let i = 0; i < 20; i++) {
    const now = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (now === prev) return now;
    prev = now;
    await page.waitForTimeout(100);
  }
  return prev;
};
const toggle = page.getByRole("button", { name: "切換亮暗主題" });

try {
  await step("open /about/ with system dark and nothing stored", async () => {
    await page.goto("/about/");
    await toggle.waitFor();
    expect((await theme()) === "(system)", "a theme was already stored");
    const pressed = await toggle.getAttribute("aria-pressed");
    expect(pressed === "true", `aria-pressed ${pressed} under system dark`);
    return { theme: await theme(), bg: await bg(), ariaPressed: pressed };
  });
  await capture("01-before");
  const before = await bg();

  await step("click 亮暗 -> light", async () => {
    await toggle.click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
    const pressed = await toggle.getAttribute("aria-pressed");
    expect(pressed === "false", `aria-pressed ${pressed} after switching to light`);
    const after = await bg();
    expect(after !== before, `body background did not change (${after})`);
    return { theme: await theme(), stored: await page.evaluate(() => localStorage.getItem("theme")), bg: after };
  });
  await capture("02-after-toggle");

  await step("reload keeps light (no flash back to dark)", async () => {
    await page.reload();
    expect((await theme()) === "light", `theme after reload: ${await theme()}`);
    return { theme: await theme(), bg: await bg() };
  });

  await step("navigate to /cv/ keeps light", async () => {
    await page.locator("footer").getByRole("link", { name: "履歷", exact: true }).click();
    await page.waitForURL("**/cv/");
    expect((await theme()) === "light", `theme on /cv/: ${await theme()}`);
    return { url: page.url(), theme: await theme() };
  });
  await capture("03-cv-light");

  await step("click again -> dark", async () => {
    await toggle.click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
    return { stored: await page.evaluate(() => localStorage.getItem("theme")) };
  });
} finally {
  await done();
}
