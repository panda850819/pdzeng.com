import { socials } from "./site-links";

export const SITE_URL = "https://pdzeng.com";
export const PERSON_ID = `${SITE_URL}/#person`;
export const PERSON_NAME = "Panda Zeng";
export const SUBSTACK_URL = "https://pdzeng.substack.com/";
export const GITHUB_URL = "https://github.com/panda850819";

type JsonLd = Record<string, unknown>;

const CONTEXT = "https://schema.org";

export const authorRef = { "@type": "Person", "@id": PERSON_ID, name: PERSON_NAME } as const;

export const personJsonLd: JsonLd = {
  "@context": CONTEXT,
  "@type": "Person",
  "@id": PERSON_ID,
  name: PERSON_NAME,
  alternateName: ["Panda Tseng", "WEI-CHIEH TSENG"],
  jobTitle: "Operations Manager",
  url: `${SITE_URL}/`,
  sameAs: [...socials.map((s) => s.href), SUBSTACK_URL, GITHUB_URL],
};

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

type CaseInput = { title: string; summary: string; permalink: string; locale: string; company: string };

export function caseStudyJsonLd(item: CaseInput): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "Article",
    headline: item.title,
    description: item.summary,
    url: `${SITE_URL}${item.permalink}`,
    mainEntityOfPage: `${SITE_URL}${item.permalink}`,
    inLanguage: item.locale,
    about: { "@type": "Organization", name: item.company },
    author: authorRef,
  };
}

export function jsonLdScriptProps(data: JsonLd) {
  return {
    type: "application/ld+json",
    dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") },
  };
}
