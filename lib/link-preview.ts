import type { WritingPreview } from "@/lib/writing";

const URL_IN_TEXT = /https?:\/\/[^\s<>"，。、；：！？（）「」『』【】]+/gu;
const TRAILING_PUNCTUATION = /[)\]}>,.;:!?'"]+$/;

const linkInText = (text: string) => {
  for (const match of text.matchAll(URL_IN_TEXT)) {
    const raw = match[0].replace(TRAILING_PUNCTUATION, "");
    if (raw.endsWith("…")) continue;
    try {
      const url = new URL(raw);
      if (url.hostname) return url;
    } catch {}
  }
  return undefined;
};

export const sourceCardFromText = (text: string): WritingPreview | undefined => {
  const url = linkInText(text);
  if (!url) return undefined;
  const host = url.hostname.replace(/^www\./, "");
  return { targetUrl: url.href, siteName: host, title: host, description: "" };
};

type PreviewedPost = { url: string; title: string; description: string; preview?: WritingPreview };

export const sourceCardFor = (item: PreviewedPost) => {
  if (!item.preview) return undefined;
  if (item.preview.targetUrl !== item.url) return item.preview;
  return sourceCardFromText(item.description || item.title);
};

export const postImageFor = (item: PreviewedPost) =>
  item.preview && item.preview.targetUrl === item.url ? item.preview : undefined;
