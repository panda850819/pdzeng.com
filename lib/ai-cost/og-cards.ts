import { pricesUpdatedAt } from "./prices";
import { CALCULATOR, questions, type Question } from "./questions";

export type OgCard = { kicker: string; title: string; footer: string };

export const OG_FONT_FILE = "lib/ai-cost/og-font/noto-sans-tc-700.ttf";
export const OG_FONT_CHARS = "lib/ai-cost/og-font/chars.txt";

const footer = `pdzeng.com · 價格更新於 ${pricesUpdatedAt}`;

export const calculatorCard: OgCard = { kicker: "ChatGPT・Claude 月費 vs API", title: CALCULATOR.title, footer };

export const questionCard = (q: Question): OgCard => ({ kicker: CALCULATOR.title, title: q.question, footer });

export const ogCards = (): OgCard[] => [calculatorCard, ...questions.map(questionCard)];

export const ogCardChars = (): Set<string> => new Set(ogCards().flatMap(({ kicker, title, footer }) => [...`${kicker}${title}${footer}`]));
