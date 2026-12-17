import fulltext from "@/content/writing-fulltext.json";
import { renderRss } from "@/lib/rss";
import { unifiedWriting } from "@/lib/writing";

export const dynamic = "force-static";

export function GET() {
  const xml = renderRss(
    unifiedWriting().filter((post) => post.category === "writing"),
    fulltext,
  );
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
