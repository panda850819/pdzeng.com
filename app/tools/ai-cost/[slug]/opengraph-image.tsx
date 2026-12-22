import { notFound } from "next/navigation";
import { questionCard } from "@/lib/ai-cost/og-cards";
import { aiCostOgImage } from "@/lib/ai-cost/og-image";
import { CALCULATOR, questionBySlug, questions } from "@/lib/ai-cost/questions";

export const dynamic = "force-static";
export const dynamicParams = false;
export const alt = `${CALCULATOR.title} · pdzeng.com`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return questions.map((q) => ({ slug: q.slug }));
}

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const question = questionBySlug((await params).slug);
  if (!question) notFound();
  return aiCostOgImage(questionCard(question));
}
