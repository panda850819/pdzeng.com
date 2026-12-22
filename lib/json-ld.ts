import { socials } from "./site-links";

const SITE_URL = "https://pdzeng.com";
export const PERSON_ID = `${SITE_URL}/#person`;
const PERSON_NAME = "Panda Zeng";
const SUBSTACK_URL = "https://pdzeng.substack.com/";
const GITHUB_URL = "https://github.com/panda850819";

type JsonLd = Record<string, unknown>;

const CONTEXT = "https://schema.org";

export const personJsonLd: JsonLd = {
  "@context": CONTEXT,
  "@type": "Person",
  "@id": PERSON_ID,
  name: PERSON_NAME,
  alternateName: ["Panda Tseng", "WEI-CHIEH TSENG", "熊貓隨口說"],
  jobTitle: "Operator",
  knowsAbout: [
    "Company operations",
    "Go-to-market strategy",
    "Software development",
    "AI agents",
    "Workflow automation",
    "Blockchain",
    "DeFi",
  ],
  url: `${SITE_URL}/`,
  sameAs: [...socials.map((s) => s.href), SUBSTACK_URL, GITHUB_URL],
};

type CaseInput = { slug: string; title: string; summary: string; company: string; role: string; period: string };

export function aboutPersonJsonLd(cases: CaseInput[]): JsonLd {
  return {
    ...personJsonLd,
    subjectOf: cases.map((c) => ({
      "@type": "CreativeWork",
      name: c.title,
      abstract: c.summary,
      url: `${SITE_URL}/about/#${c.slug}`,
      about: { "@type": "Organization", name: c.company },
      description: `${c.role}, ${c.period}`,
    })),
  };
}

export function jsonLdScriptProps(data: JsonLd) {
  return {
    type: "application/ld+json",
    dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") },
  };
}

type EssayInput = { url: string; substackUrl: string; title: string; description: string; publishedAt: string; imageUrl?: string };

const AUTHOR = { "@type": "Person", "@id": PERSON_ID, name: PERSON_NAME, url: `${SITE_URL}/` };

export function blogPostingJsonLd(essay: EssayInput): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "BlogPosting",
    "@id": `${essay.url}#article`,
    url: essay.url,
    mainEntityOfPage: essay.url,
    headline: essay.title,
    description: essay.description,
    datePublished: essay.publishedAt,
    inLanguage: "zh-TW",
    ...(essay.imageUrl ? { image: essay.imageUrl } : {}),
    author: AUTHOR,
    publisher: AUTHOR,
    isPartOf: { "@type": "Blog", name: "熊貓隨口說", url: `${SITE_URL}/substack/` },
    sameAs: essay.substackUrl,
    isBasedOn: essay.substackUrl,
  };
}

type WebApplicationInput = { name: string; path: string; description: string; dateModified: string };

export function webApplicationJsonLd(app: WebApplicationInput): JsonLd {
  const url = `${SITE_URL}${app.path}`;
  return {
    "@context": CONTEXT,
    "@type": "WebApplication",
    "@id": `${url}#app`,
    name: app.name,
    url,
    description: app.description,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    inLanguage: "zh-TW",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "TWD" },
    author: AUTHOR,
    dateModified: app.dateModified,
  };
}

type FaqItem = { question: string; answer: string; path: string };

export function faqPageJsonLd({ path, items }: { path: string; items: FaqItem[] }): JsonLd {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    inLanguage: "zh-TW",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      url: `${SITE_URL}${item.path}`,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
