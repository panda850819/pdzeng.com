import { isMurmurTalk, unifiedWriting, type MurmurTalkItem } from "@/lib/writing";
import { FEED_PAGE_SIZE, type FeedItem } from "@/lib/writing-feed";

const toFeedItem = ({ id, title, description, url, publishedAt, locale, source, preview }: MurmurTalkItem): FeedItem => ({
  id,
  title,
  description,
  url,
  publishedAt,
  locale,
  source,
  ...(preview && { preview }),
});

export function feedPages(): FeedItem[][] {
  const items = unifiedWriting().filter(isMurmurTalk).map(toFeedItem);
  const pages: FeedItem[][] = [];
  for (let start = 0; start < items.length; start += FEED_PAGE_SIZE) pages.push(items.slice(start, start + FEED_PAGE_SIZE));
  return pages;
}
