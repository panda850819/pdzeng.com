import { workBySlug } from "@/lib/content";
import { WEB3_SINCE, writingStats } from "@/lib/home-data";

type SourceCounts = Parameters<typeof writingStats>[0];

export type AboutFact = { label: string; value: string; unit?: string; href?: string };

const TEAM_GROWTH = /團隊從 (\d+) 人擴展到 (\d+) 人/;

export const teamGrowth = (summary: string) => {
  const match = summary.match(TEAM_GROWTH);
  if (!match) throw new Error("about facts: the TONX case summary no longer states the team growth");
  return { from: Number(match[1]), to: Number(match[2]) };
};

export const aboutFacts = (sources: SourceCounts): AboutFact[] => {
  const stats = writingStats(sources);
  const tonx = workBySlug("tonx-ops-from-zero");
  if (!tonx) throw new Error("about facts: the TONX case study is missing");
  const team = teamGrowth(tonx.summary);
  return [
    { label: "隨口說短貼", value: String(stats.shortPosts), unit: "則", href: "/writing/" },
    { label: "Substack 長文", value: String(stats.essays), unit: "篇", href: "/substack/" },
    { label: "進入 Web3", value: String(WEB3_SINCE), unit: "年" },
    { label: "TONX 團隊", value: `${team.from} → ${team.to}`, unit: "人", href: tonx.permalink },
  ];
};
