import type { MurmurTalkItem } from "@/lib/writing";

export const FEED_PAGE_SIZE = 24;

export type FeedItem = Pick<MurmurTalkItem, "id" | "title" | "description" | "url" | "publishedAt" | "locale" | "source" | "preview">;

export type FeedPage = { items: FeedItem[] };

export const feedPagePath = (page: number) => `/writing/items/${page}.json`;
