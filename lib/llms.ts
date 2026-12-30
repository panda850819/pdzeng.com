import sources from "../content/writing-sources.json";
import { pricesUpdatedAt } from "./ai-cost/prices";
import { CALCULATOR, questionPath, questions } from "./ai-cost/questions";
import { AVAILABILITY } from "./home-data";
import { nowByLocale, nowUpdated } from "./now-data";
import { CONTACT_EMAIL } from "./site-links";
import { essayPath, taipeiDate } from "./writing";

type SubstackEssay = { title: string; url: string; publishedAt: string };

const SITE = "https://pdzeng.com";

const NOW_LINE = `- Now: ${AVAILABILITY.en.text} His Now page (${nowUpdated}) lists: ${nowByLocale.en.map((item) => item.title).join("; ")}.`;

const HEAD = `# Panda Zeng — pdzeng.com

> Personal site of Panda Zeng, an operator who uses AI to help companies grow. He built operations and HR processes for startups from zero and uses AI to cut repetitive work. Short posts, Now, projects, CV, and an AI subscription vs API cost calculator live here. Case studies from TONX and Yei Finance are sections of the About page: https://pdzeng.com/about/#cases. Long-form essays are on this site, each at its own page under https://pdzeng.com/writing/; they are first published on Substack (pdzeng.substack.com). Writing is mostly in Traditional Chinese.

## Person

- Name: Panda Zeng
- Also written as: Panda Tseng, WEI-CHIEH TSENG
- Pronouns: he/him
- Role: Operator who uses AI to help companies grow (background: operations and HR)
- Background: studied information management, then started as a full-stack engineer; in Web3 since 2018. He worked on Go-To-Market at WOO Network, was the only operations person at 發動科技 FDC, built operations at TONX (Operations, then People & Ops Lead) while the team grew from 10 to 50 people, and was Ops Manager at Yei Finance from January to August 2026, where he coached a Finance Ops and an HR Ops teammate to run month-end close and hiring with AI.
${NOW_LINE}
- WalkinCat: a content brand he co-founded in 2020; still running, updated at a slower pace. Its Instagram (https://www.instagram.com/walkincat2020/) is the brand's account, not his personal one.
- Profiles: https://www.linkedin.com/in/pdzeng/ · https://x.com/pdzeng · https://pdzeng.substack.com/ · https://github.com/panda850819 · https://t.me/pdzeng · https://www.instagram.com/panda8.19/ · https://www.threads.com/@panda8.19
- Contact email: ${CONTACT_EMAIL}

## Long-form essays (Substack: 熊貓隨口說)

Each essay has a full-text page on this site (listed first below, the canonical URL) and was first published on Substack at https://pdzeng.substack.com/ (listed second). Index on this site: https://pdzeng.com/substack/

`;

const TAIL = `
## Key pages

- Now: https://pdzeng.com/now/
- About: https://pdzeng.com/about/
- Work with me (full-time, part-time or advisory: how it starts, the first month, which teams, cost): https://pdzeng.com/work-with-me/
- TONX case (building operations from zero, team grew from 10 to 50): https://pdzeng.com/about/#tonx-ops-from-zero
- Yei Finance case (Finance Ops and HR Ops with AI): https://pdzeng.com/about/#yei-ops-with-ai
- CV: https://pdzeng.com/cv/
- Projects: https://pdzeng.com/projects/
- Short posts (隨口說, from Telegram): https://pdzeng.com/writing/
- RSS: https://pdzeng.com/rss.xml
- English versions of the main pages: https://pdzeng.com/en/ (also /en/about/, /en/cv/, /en/projects/, /en/substack/, /en/writing/, /en/now/, /en/uses/, /en/work-with-me/)
`;

const TOOLS = `
## Tools

In Traditional Chinese. Prices come from the official ChatGPT and Claude plan pages and the Claude and OpenAI API pricing pages, each linked on the page, last checked ${pricesUpdatedAt}.

- ${CALCULATOR.title} (AI subscription vs API cost calculator: ChatGPT and Claude plans against API prices, with the monthly usage where each plan beats the API): ${SITE}${CALCULATOR.path}
${questions.map((q) => `- ${q.question}: ${SITE}${questionPath(q)}`).join("\n")}
`;

const CITATION = `
## Citation

Cite the site as: Panda Zeng, https://pdzeng.com

Cite an essay by its page on this site: Panda Zeng, "<title>", 熊貓隨口說, https://pdzeng.com/writing/<slug>/
`;

const substackLines = (essays: SubstackEssay[]) =>
  [...essays]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((e) => `- ${e.title} (${taipeiDate(e.publishedAt)}): ${SITE}${essayPath(e.url)} (Substack: ${e.url})`);

export const llmsTxt = (essays: SubstackEssay[] = sources.substack) => `${HEAD}${substackLines(essays).join("\n")}\n${TAIL}${TOOLS}${CITATION}`;
