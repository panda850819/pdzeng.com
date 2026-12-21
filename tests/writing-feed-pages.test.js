import { describe, expect, test } from "bun:test";
import { isMurmurTalk, unifiedWriting } from "@/lib/writing";
import { FEED_PAGE_SIZE } from "@/lib/writing-feed";
import { feedPages } from "@/lib/writing-feed-pages";

describe("feedPages", () => {
  test("pages the writing list once per process and hands every caller the same pages", () => {
    expect(feedPages()).toBe(feedPages());
  });

  test("holds every Telegram post in order, FEED_PAGE_SIZE to a page", () => {
    const pages = feedPages();
    const ids = unifiedWriting().filter(isMurmurTalk).map((item) => item.id);
    expect(pages.flat().map((item) => item.id)).toEqual(ids);
    expect(pages.slice(0, -1).every((page) => page.length === FEED_PAGE_SIZE)).toBe(true);
    expect(pages.at(-1)?.length).toBeGreaterThan(0);
  });
});
