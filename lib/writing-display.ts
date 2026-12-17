import type { UnifiedWritingItem } from "@/lib/writing";

type DisplayItem = Pick<UnifiedWritingItem, "title" | "description" | "source" | "preview">;

export const formatDate = (value: string) => value.slice(0, 10);

export const telegramNote = (item: DisplayItem) =>
  (item.description || item.title)
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/🔗/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const writingHeadline = (item: DisplayItem) => {
  if (item.source === "telegram") {
    return telegramNote(item) || item.preview?.title || item.preview?.description || item.title;
  }
  return item.title;
};
