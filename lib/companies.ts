type Company = { names: readonly string[]; url?: string };

export const companies = [
  { names: ["Yei Finance"], url: "https://www.yei.finance/" },
  { names: ["TONX"], url: "https://tonx.ai/" },
  { names: ["發動科技 FDC"] },
  { names: ["WOO Network"], url: "https://woox.io/" },
  { names: ["WalkinCat"], url: "https://walkincat.org/" },
  { names: ["台灣區塊鏈大學聯盟", "Taiwan Blockchain Academia"] },
  { names: ["YuStar Limit", "YuStar"] },
  { names: ["DEXON"], url: "https://dexon.org/" },
] as const satisfies readonly Company[];

export type CompanyName = (typeof companies)[number]["names"][number];

export function companyUrl(name: CompanyName): string | undefined {
  const company: Company | undefined = companies.find((c) => (c.names as readonly string[]).includes(name));
  return company?.url;
}
