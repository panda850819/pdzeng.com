import { companyUrl } from "@/lib/companies";

type UsesItem = {
  name: string;
  alias?: string;
  use: string;
  href?: string;
};

export type UsesSection = {
  id: string;
  title: string;
  intro: string;
  items: UsesItem[];
};

export const usesUpdated = "2026-12";

export const usesSections: UsesSection[] = [
  {
    id: "infra",
    title: "基礎設施",
    intro: "讓服務和網站一直在線的底層。",
    items: [
      { name: "VPS", use: "跑需要全天在線的常駐服務與 Bot。" },
      { name: "Cloudflare", use: "管 DNS、用 Workers 託管這個靜態網站，也擋掉惡意流量。", href: "https://www.cloudflare.com/" },
      { name: "Tailscale", use: "把自己的幾台機器串成一張私有網路，不必對外開埠。", href: "https://tailscale.com/" },
      { name: "n8n", use: "把重複的手動工作接成自動化流程。", href: "https://n8n.io/" },
      { name: "GitHub Actions", use: "跑 CI 檢查，合併後自動部署。", href: "https://github.com/features/actions" },
    ],
  },
  {
    id: "dev",
    title: "開發",
    intro: "每天寫程式會打開的東西。",
    items: [
      { name: "Mac Mini", use: "主要的開發機，本機的 agent 也跑在這台。", href: "https://www.apple.com/mac-mini/" },
      { name: "Claude Code", use: "寫程式和審查 PR 的主力。", href: "https://www.anthropic.com/claude-code" },
      { name: "Rex", use: "同時管理多個終端機與 coding agent。", href: "https://www.superlogical.com/rex" },
      { name: "GitHub", use: "放程式碼、開 PR、做 code review。", href: "https://github.com/" },
      { name: "Bun", use: "套件管理、跑腳本和測試都交給它。", href: "https://bun.sh/" },
      { name: "Next.js", use: "這個網站的框架，輸出成靜態頁面。", href: "https://nextjs.org/" },
      { name: "Tailwind CSS", use: "寫樣式，配合自訂的顏色與字型變數。", href: "https://tailwindcss.com/" },
    ],
  },
  {
    id: "team",
    title: "AI 團隊",
    intro: "Grok Bot 團隊：一組各有分工的 Bot，每個只管自己那一塊。",
    items: [
      { name: "Grok Bot", use: "整支團隊跑在上面，每個 Bot 各自一個對話與分工。", href: "https://grok.com/product/bot" },
      { name: "Hermes Agent", use: "開源、有記憶與技能的 AI agent，跑在自己的機器上。", href: "https://hermesagent.com/" },
      { name: "執行長", use: "統籌優先順序，把事情派給對的 Bot。" },
      { name: "工程長", alias: "Allen", use: "負責開發、維運、設計原型，以及 PR 與部署。" },
      { name: "研究長", alias: "Alvin", use: "研究加密與 DeFi，產出晨報和中文圈的注意力摘要。" },
      { name: "理財顧問", use: "整理個人理財狀況，提醒該留意的風險。" },
      { name: "教練", alias: "Health Coach", use: "把重訓、跑步、匹克球排成一份週計畫，再搭配飲食。" },
      { name: "法務", alias: "Legal Bot", use: "查台灣的法規與判例，涵蓋合約、消保與勞動法。" },
      { name: "客服物流", use: "處理電商的客服回覆與物流進度。" },
      { name: "社群排程", alias: "Muse Bot", use: "排程並經營社群貼文。" },
      { name: "品牌", alias: "走路貓", use: "經營區塊鏈與加密主題的品牌內容。", href: companyUrl("WalkinCat") },
      { name: "品牌", alias: "熊貓隨口說", use: "經營個人品牌在 X 與 Substack 上的內容。" },
      { name: "特價獵人", alias: "Deal Hunter", use: "盯著指定類別的商品，有折扣就通知。" },
      { name: "HR", alias: "Dr Eggbot", use: "建立新的 Bot，整理既有 Bot 的設定與分工。" },
    ],
  },
  {
    id: "daily",
    title: "日常工具",
    intro: "寫字、聯絡用的日常工具。",
    items: [
      { name: "Substack", use: "寫長文、寄電子報。", href: "https://substack.com/" },
      { name: "X", use: "發短想法，追產業動態。", href: "https://x.com/" },
      { name: "Telegram", use: "日常聯絡，也是「隨口說」短貼的來源。", href: "https://telegram.org/" },
    ],
  },
];

const usesEn: Record<string, { title: string; intro: string; uses: string[]; names?: Record<number, string> }> = {
  infra: {
    title: "Infrastructure",
    intro: "The layer that keeps services and this site online.",
    uses: [
      "Runs always-on services and bots.",
      "DNS, hosting this static site on Workers, and blocking malicious traffic.",
      "Links my machines into one private network without opening ports.",
      "Turns repetitive manual work into automated flows.",
      "Runs CI checks and deploys after merge.",
    ],
  },
  dev: {
    title: "Development",
    intro: "What I open every day to write code.",
    uses: [
      "Main development machine; local agents run here too.",
      "My main tool for writing code and reviewing PRs.",
      "Manages several terminals and coding agents at once.",
      "Code, pull requests and code review.",
      "Package management, scripts and tests.",
      "The framework behind this site, exported as static pages.",
      "Styling, with custom colour and font variables.",
    ],
  },
  team: {
    title: "AI team",
    intro: "A Grok Bot team: a set of bots, each owning one area.",
    uses: [
      "The whole team runs on it, each bot with its own chat and role.",
      "An open-source AI agent with memory and skills, running on my own machine.",
      "Sets priorities and hands work to the right bot.",
      "Development, ops, design prototypes, PRs and deploys.",
      "Crypto and DeFi research; writes the morning brief and a digest of Chinese-language chatter.",
      "Keeps track of personal finances and flags risks to watch.",
      "Turns lifting, running and pickleball into a weekly plan, paired with meals.",
      "Looks up Taiwanese law and case law: contracts, consumer protection and labour law.",
      "Handles e-commerce customer replies and shipping status.",
      "Schedules and runs social posts.",
      "Runs brand content on blockchain and crypto.",
      "Runs my personal brand's content on X and Substack.",
      "Watches chosen product categories and alerts me to discounts.",
      "Creates new bots and keeps the existing bots' setup and roles in order.",
    ],
    names: { 2: "Chief Executive", 3: "Chief Engineer", 4: "Chief Researcher", 5: "Finance Advisor", 6: "Coach", 7: "Legal", 8: "Support & Logistics", 9: "Social Scheduler", 10: "Brand", 11: "Brand", 12: "Deal Hunter" },
  },
  daily: {
    title: "Everyday tools",
    intro: "Everyday tools for writing and keeping in touch.",
    uses: ["Long-form essays and the newsletter.", "Short thoughts and following the industry.", "Day-to-day contact, and the source of the 隨口說 short posts."],
  },
};

export const usesSectionsEn: UsesSection[] = usesSections.map((section) => {
  const en = usesEn[section.id];
  if (!en || en.uses.length !== section.items.length) throw new Error(`uses: English copy for ${section.id} is out of step`);
  return {
    ...section,
    title: en.title,
    intro: en.intro,
    items: section.items.map((item, i) => ({ ...item, name: en.names?.[i] ?? item.name, use: en.uses[i] })),
  };
});
