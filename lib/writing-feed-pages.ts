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

const paginate = (): readonly (readonly FeedItem[])[] => {
  const items = unifiedWriting().filter(isMurmurTalk).map(toFeedItem);
  const pages: FeedItem[][] = [];
  for (let start = 0; start < items.length; start += FEED_PAGE_SIZE) pages.push(items.slice(start, start + FEED_PAGE_SIZE));
  return pages;
};

let pages: readonly (readonly FeedItem[])[] | undefined;

export function feedPages(): readonly (readonly FeedItem[])[] {
  pages ??= paginate();
  return pages;
}
