export const nowUpdated = "2026-12";

export type NowItem = { title: string; detail: string; link?: { href: string; label: string } };

export const now: NowItem[] = [
  { title: "找下一份工作", detail: "兼職、全職都在看。想找能用營運加上 AI，幫團隊長大的位置。", link: { href: "/about/", label: "關於我" } },
  { title: "減脂", detail: "從 83 kg 開始，目前 80 kg；下一站 75 kg，最後到 70 kg。" },
  { title: "跑步", detail: "一週一次長距離、一次 tempo 或間歇，再加 1–2 天 zone 2。目標是 2027 渣打馬半馬，2:30 內完賽。" },
  { title: "重訓", detail: "一週兩練。" },
  { title: "英文", detail: "跟 AI 家教練英文對話和面試問答：讀一段英文分享，再用自己的話寫三到五句。" },
  { title: "AI 團隊", detail: "用 Grok Bot 組了一支分工的 AI 團隊，處理信件、行程、訓練、理財這些個人事務。", link: { href: "/uses/", label: "看分工" } },
  { title: "投資", detail: "大盤 ETF（S&P 500、0050），定期定額，遇到大跌再加碼。" },
];
