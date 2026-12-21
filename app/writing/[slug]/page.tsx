import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EssayPage } from "@/components/pages/essay-page";
import { essayBySlug, essays } from "@/lib/essays";
import { FEED_ALTERNATES } from "@/lib/site-meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return essays.map((essay) => ({ slug: essay.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const essay = essayBySlug((await params).slug);
  if (!essay) return {};
  return {
    title: essay.title,
    description: essay.description,
    alternates: { canonical: essay.path, types: FEED_ALTERNATES },
    openGraph: {
      title: essay.title,
      description: essay.description,
      url: essay.path,
      siteName: "Panda Zeng",
      locale: "zh_TW",
      type: "article",
      publishedTime: essay.publishedAt,
      ...(essay.imageUrl ? { images: [{ url: essay.imageUrl }] } : {}),
    },
  };
}

export default async function Essay({ params }: { params: Promise<{ slug: string }> }) {
  const essay = essayBySlug((await params).slug);
  if (!essay) notFound();
  return <EssayPage essay={essay} />;
}
