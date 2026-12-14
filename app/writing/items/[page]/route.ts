import { feedPages } from "@/lib/writing-feed-pages";
import type { FeedPage } from "@/lib/writing-feed";

export const dynamic = "force-static";

export function generateStaticParams() {
  return feedPages()
    .slice(1)
    .map((_, index) => ({ page: `${index + 1}.json` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const body: FeedPage = { items: feedPages()[Number.parseInt(page, 10)] ?? [] };
  return Response.json(body);
}
