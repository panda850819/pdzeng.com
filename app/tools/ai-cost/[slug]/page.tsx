import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AiCostQuestionPage } from "@/components/pages/ai-cost-question-page";
import { prices } from "@/lib/ai-cost/prices";
import { questionBySlug, questionPath, questions } from "@/lib/ai-cost/questions";
import { FEED_ALTERNATES } from "@/lib/site-meta";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return questions.map((q) => ({ slug: q.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const question = questionBySlug((await params).slug);
  if (!question) return {};
  const description = question.answer(prices);
  const url = questionPath(question);
  return {
    title: question.question,
    description,
    alternates: { canonical: url, types: FEED_ALTERNATES },
    openGraph: { title: question.question, description, url, siteName: "Panda Zeng", locale: "zh_TW", type: "article" },
  };
}

export default async function Page({ params }: Params) {
  const question = questionBySlug((await params).slug);
  if (!question) notFound();
  return <AiCostQuestionPage question={question} />;
}
