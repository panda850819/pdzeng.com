import type { MetadataRoute } from "next";
import { TRANSLATED } from "@/components/lang-switch";
import { localize } from "@/lib/i18n";
import { pricesUpdatedAt } from "@/lib/ai-cost/prices";
import { CALCULATOR, questionPath, questions } from "@/lib/ai-cost/questions";
import { published } from "@/lib/content";
import { unifiedWriting } from "@/lib/writing";

export const dynamic = "force-static";

const SITE = "https://pdzeng.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = TRANSLATED.flatMap((path) => {
    const languages = { "zh-Hant": `${SITE}${path}`, en: `${SITE}${localize(path, "en")}` };
    return [path, localize(path, "en")].map((url) => ({
      url: `${SITE}${url}`,
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : 0.8,
      alternates: { languages },
    }));
  });

  const posts = published.map((p) => ({
    url: `${SITE}${encodeURI(p.permalink)}`,
    lastModified: p.publishedAt,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const essays = unifiedWriting()
    .filter((item) => item.source === "substack")
    .map((item) => ({
      url: `${SITE}${item.url}`,
      lastModified: item.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  const tools = [CALCULATOR.path, ...questions.map(questionPath)].map((path) => ({
    url: `${SITE}${path}`,
    lastModified: pricesUpdatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...pages, ...tools, ...essays, ...posts];
}
