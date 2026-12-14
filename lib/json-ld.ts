import { socials } from "./site-links";

const SITE_URL = "https://pdzeng.com";
export const PERSON_ID = `${SITE_URL}/#person`;
const PERSON_NAME = "Panda Zeng";
const SUBSTACK_URL = "https://pdzeng.substack.com/";
const GITHUB_URL = "https://github.com/panda850819";

type JsonLd = Record<string, unknown>;

const CONTEXT = "https://schema.org";

const authorRef = { "@type": "Person", "@id": PERSON_ID, name: PERSON_NAME } as const;

export const personJsonLd: JsonLd = {
  "@context": CONTEXT,
  "@type": "Person",
  "@id": PERSON_ID,
  name: PERSON_NAME,
  alternateName: ["Panda Tseng", "WEI-CHIEH TSENG"],
  jobTitle: "Operator",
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

type PostInput = { title: string; description: string; permalink: string; publishedAt: string; locale: string };

export function blogPostingJsonLd(post: PostInput): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: `${SITE_URL}${post.permalink}`,
    datePublished: post.publishedAt,
    inLanguage: post.locale,
    author: authorRef,
  };
}

export function jsonLdScriptProps(data: JsonLd) {
  return {
    type: "application/ld+json",
    dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") },
  };
}
