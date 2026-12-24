import type { CompanyName } from "@/lib/companies";

export type CvLang = "en" | "zh";

type Role = {
  company: CompanyName;
  role: string;
  period: string;
  location: string;
  highlights?: string[];
};

const summaryEn =
  "Operations and people leader with 4+ years at Web3 startups: built the TONX team with the founders from 10 to 50 people, leading recruiting, and owned legal and negotiation for a US$22.5M partnership agreement. A full-stack background lets me write PRDs, lead engineers through delivery, and bring AI agents into everyday team workflows.";

const experienceEn: Role[] = [
  {
    company: "Yei Finance",
    role: "Ops Manager",
    period: "2026/01/26 – 2026/08/31",
    location: "Remote",
    highlights: [
      "Built Finance Ops and HR Ops from scratch: hired and led 2 team members, who ran month-end close and recruiting independently within 3 months. Cut month-end close from a planned ~2 weeks to 3–5 days through iterative refinement.",
      "Held 1:1s with every team member within two weeks of joining as an incoming manager, then reprioritized work and reassigned responsibilities to fit each person.",
      "Audited and fixed access and security risks: reviewed 20–30 services on Railway across multiple products, found error-prone deployments and plaintext credentials, and moved secrets into managed storage. Took 1Password from 1–2 users to mandatory company-wide use, with written policies and processes.",
      "Introduced AI workflows and knowledge bases: rolled out Hermes Agent and a company knowledge base to all ~10 employees, and Gbrain to a cross-organization team, so members could retrieve past work and data on demand.",
      "Built cross-functional operating processes for month-end close, recruiting, expense reimbursement, and access reviews, supporting the Product and Dev teams and reporting directly to the founder.",
      "Assessed ISO 27001 adoption: weighed team size against implementation cost and recommended deferring it to avoid premature spending.",
    ],
  },
  {
    company: "TONX",
    role: "People & Ops Lead",
    period: "2025/06 – 2025/12",
    location: "Hybrid",
    highlights: [
      "Built the team with the founders from 10 to 50 people in 6–12 months and led recruiting. Screened 500–1,000 résumés, interviewed 100–200 candidates, and filled each role in about a month. Personally recruited the first ~10 core hires, including the first engineers, PMs, a senior PM, and a senior tech lead; also onboarded a team brought in through a JV.",
      "Built operations from scratch: implemented accounting and payroll systems that cut monthly overhead by 15%. Hired and led a two-person People & Ops team and ran company-wide performance reviews.",
      "Handled HR operations with accountants and lawyers: labor and health insurance, pensions, payroll, terminations, employment contracts, and company policies.",
    ],
  },
  {
    company: "TONX",
    role: "Operations",
    period: "2023/07 – 2025/06",
    location: "On-site",
    highlights: [
      "Owned legal and negotiation for KTON's US$22.5M multinational partnership agreement, handling internal and external legal matters and negotiating directly with the counterparty's senior management, cutting the signing timeline from two months to three weeks.",
      "Resolved an RPC outage crisis and sourced customers for the resulting product, TONX API: when a TON network upgrade halted RPC and node services while a client urgently needed to withdraw funds from its Tonkey multisig treasury, coordinated the client and engineers to switch to self-hosted nodes and an in-house RPC, completing the withdrawal in about 3 hours with zero loss of funds. The company later productized that infrastructure as TONX API (https://tonxapi.com), and I sourced its customers.",
      "Drove launch and business development for TonStake/KTON, the first and largest staking pool on TON (US$400M+ peak assets), and Tonkey: market research, requirements gathering, launch coordination, user feedback, and client onboarding. Sourced partners with key capabilities and brought the founders into negotiations.",
      "Led an emergency migration to GCP without a DevOps team: when the data center went down for an upgrade and power cut, rapidly sourced engineers and drafted the migration plan, completing the cutover with 4 hours of downtime.",
      "Coordinated large-scale summits across Taiwan, Singapore, Hong Kong, and Bangkok, including ABS and Token2049, with 10,000+ attendees, partnering with the TON Foundation to raise product visibility and partner trust.",
    ],
  },
  {
    company: "發動科技 FDC",
    role: "COO",
    period: "2022/06 – 2023/07",
    location: "Taiwan",
    highlights: [
      "Led product planning and delivery of \"NFT NEO\" for Meet Taipei 2022, the first voting NFT at Asia's largest startup expo. Visitors claimed it and voted with only an email login, no wallet needed. Aligned issuance and participation plans with the organizer, drawing 510,000+ votes over 3 days from roughly 72,000 visits.",
      "Wrote PRDs and led the team to deliver 5 Web3 projects, including NFT issuance, on-chain deployment, and Web2-to-Web3 consulting for enterprises.",
      "Built the operations function as the sole operations lead in a team of fewer than 10, supporting the company's shift from contract work to product incubation.",
      "Handled HR operations with accountants and lawyers: labor and health insurance, pensions, payroll, terminations, employment contracts, and company policies.",
    ],
  },
  {
    company: "WalkinCat",
    role: "Co-Founder",
    period: "2020/07 – Present",
    location: "Taipei · Remote",
    highlights: [
      "Co-founded a content brand covering AI, productivity and Web3, and led 4 writers, owning ideation, editorial planning, and writing across 8+ channels, with about 500 members each on Telegram and X.",
      "Monetized through a three-tier sponsorship model, delivering sponsored content for Amber Group and Matrixport, and co-hosted a STEPN AMA with Zombit.",
      "Hosted 2 offline investor meetups through invite-only referrals that fed attendees back into the online community.",
    ],
  },
  {
    company: "Taiwan Blockchain Academia",
    role: "Board Supervisor",
    period: "2019/06 – Present",
    location: "Taiwan",
  },
  {
    company: "WOO Network",
    role: "Marketing Associate",
    period: "2021/09 – 2022/01",
    location: "Remote",
    highlights: [
      "Built the exchange's Chinese blog from scratch, setting content strategy and publishing cadence; produced 50 articles with 10,000+ total views.",
      "Managed a ~1,000-member Chinese Telegram community, and designed and launched a Telegram bot (welcome flow and keyword-triggered CTAs) to drive engagement and daily active users.",
      "Planned and hosted a private dinner for 30–50 top Chinese-speaking KOLs, building relationships that led to 3 follow-up collaborations.",
    ],
  },
  {
    company: "YuStar Limit",
    role: "Full-Stack Engineer",
    period: "2018/09 – 2020/05",
    location: "Taiwan",
    highlights: [
      "Single-handedly built a foreign-worker recruitment platform from scratch in PHP Laravel, adopted by 3–5 agencies. Agencies upload and manage worker profiles, filter candidates, and check the documents required for each placement.",
      "Integrated bank systems to generate payment slips, so workers or agencies could pay post-arrival fees through the platform.",
    ],
  },
  {
    company: "DEXON",
    role: "Campus Ambassador",
    period: "2019/02 – 2019/06",
    location: "Taiwan",
    highlights: [
      "Ran 2 developer workshops (about 50 attendees each) in Tainan and at NKUST, teaching smart contract development and token contract deployment.",
      "Promoted DEXON, a Taiwan-built public blockchain, at 2–3 universities, and co-wrote and edited technical content.",
    ],
  },
];

const achievementsEn = [
  { title: "Runner-up — International Blockchain Olympiad", year: "2019 · Hong Kong" },
  { title: "Champion — 6th Tsinghua Entrepreneurship Competition, Blockchain", year: "2019 · Hsinchu" },
  { title: "Runner-up — BTSC Youth Innovation & Entrepreneurship Competition", year: "2019 · Taichung" },
  { title: "Champion — APP Mobile Innovation Competition, iOS", year: "2018 · Taichung" },
  { title: "3rd — China Collegiate Computing Competition, Mobile Apps", year: "2018 · Zhejiang" },
  { title: "3rd — Ocean Innovation & Entrepreneurship Competition", year: "2018 · Kaohsiung" },
  { title: "Honorable Mention — NKUST Fintech Competition", year: "2018 · Kaohsiung" },
];

const educationEn = [
  {
    school: "National Kaohsiung University of Science and Technology",
    degree: "Bachelor's — Information Management",
    period: "2014/09 – 2018/06",
  },
];

const skillsEn = [
  { group: "Blockchain & Web3", items: ["DeFi protocols", "Smart contracts", "Web3 integration"] },
  { group: "Development", items: ["Full-stack", "Backend", "iOS", "CLI tooling"] },
  { group: "Operations", items: ["People & ops", "Financial accounting", "Process design", "Content strategy"] },
  { group: "AI & automation", items: ["Agent systems", "LLM pipelines", "Workflow automation"] },
];

const experienceZh: Role[] = [
  {
    company: "Yei Finance",
    role: "Ops Manager",
    period: "2026/01/26 – 2026/08/31",
    location: "遠端",
    highlights: [
      "從零建立 Finance Ops 與 HR Ops：招募並帶領 2 位成員，3 個月內讓成員能獨立完成月結與招募；月結原本預計要約 2 週，經過滾動調整縮短到 3–5 天。",
      "空降後兩週內和每位成員 1 on 1：了解每個人的工作內容和顧慮，再依此調整工作優先順序和分工，把成員放到更合適的位置。",
      "盤點並修補權限與資安風險：盤點 Railway 上橫跨多個產品的 20–30 項服務，找出部署容易出錯、密碼用明文存放等問題，並改用 Secret 管理；把 1Password 從只有 1–2 人用推到全員必用，訂好使用規範和流程。",
      "導入 AI 工作流程與知識庫：替全公司約 10 人導入 Hermes Agent 和公司知識庫，也在跨組織團隊導入 Gbrain，讓成員能隨時調出過去的工作紀錄和資料。",
      "建立跨部門營運流程：建立月結、招募、報銷、權限盤點等流程，支援 Product 和 Dev 團隊的流程需求，直接向創辦人回報。",
      "評估 ISO 27001 導入：比較團隊規模和導入成本後，建議現階段暫緩，避免過早投入資源。",
    ],
  },
  {
    company: "TONX",
    role: "People & Ops Lead",
    period: "2025/06 – 2025/12",
    location: "混合",
    highlights: [
      "和創辦人一起用半年到一年，把團隊從 10 人建到 50 人，由我主導招募：篩選 500–1,000 份履歷、面試 100–200 人，平均約 1 個月補滿一個職缺。第一批約 10 位核心成員由我主導招募，包含首批工程師和 PM、資深 PM、資深技術主管；期間也透過 JV 併入另一支團隊。",
      "從零建立營運職能：導入會計與薪資制度，每月營運開銷降低 15%；招募並帶領 2 位成員組成 People & Ops 團隊，負責全公司的績效考核。",
      "人資實務：與會計師、律師協作，處理勞健保與勞退、薪資計算、員工資遣、勞動契約與公司規章。",
    ],
  },
  {
    company: "TONX",
    role: "Operations",
    period: "2023/07 – 2025/06",
    location: "現場",
    highlights: [
      "負責 KTON 的 US$22.5M 跨國合作協議法務與談判：代表核心營運團隊，獨立處理內外部法務，並直接和對方高層談判，把關鍵簽約時程從 2 個月縮短到 3 週。",
      "解決 RPC 中斷危機，並為後續產品 TONX API 開發客戶：TON 網路升級讓 RPC 和節點服務全面暫停，客戶急著從 Tonkey 多簽金庫提領資金；我同時對接客戶和工程師，改用自行部署的節點和自家 RPC，約 3 小時內讓客戶完成提領、資金零損失。之後公司把這套基礎設施做成產品 TONX API（https://tonxapi.com），由我負責開發客戶。",
      "推動 TonStake／KTON 質押服務（TON 上第一個、也是最大的質押池，管理資產峰值 US$400M+）和 Tonkey 的上線與商務拓展：負責市場調研、需求整理、上線協作、用戶回饋和新客戶 onboarding，並找出具備關鍵能力的合作對象，帶創辦人去洽談。",
      "在沒有 DevOps 團隊的情況下，主導緊急遷移到 GCP：機房升級並斷電時，緊急找來工程師、訂出遷移計畫，把服務撤換到 GCP，停機控制在 4 小時內並完成切換。",
      "統籌台灣、新加坡、香港、曼谷 4 地的大型峰會：包括 ABS、Token2049，總參與人數 10,000 人以上，同時和 TON Foundation 合作，提升產品曝光和合作夥伴的信任。",
    ],
  },
  {
    company: "發動科技 FDC",
    role: "COO",
    period: "2022/06 – 2023/07",
    location: "台灣",
    highlights: [
      "主導 Meet Taipei 2022「NFT NEO」的產品規劃與交付：亞洲最大新創展會第一次發行的投票 NFT，觀展者只要用 Email 登入就能領取和投票，不必另外安裝錢包。由我和主辦方對齊發行和參與規劃，展會 3 天內累計 51 萬張以上的投票，現場近 7.2 萬人次。",
      "撰寫 PRD 並帶領團隊交付 5 個 Web3 專案：涵蓋 NFT 發行、鏈上部署，以及協助企業從 Web2 轉型到 Web3 的顧問案。",
      "建立公司營運職能：在不到 10 人的團隊裡擔任唯一的營運負責人，支持公司從接案轉型成產品孵化服務。",
      "人資實務：與會計師、律師協作，處理勞健保與勞退、薪資計算、員工資遣、勞動契約與公司規章。",
    ],
  },
  {
    company: "WalkinCat",
    role: "Co-Founder",
    period: "2020/07 – 至今",
    location: "台北 · 遠端",
    highlights: [
      "共同創辦內容品牌，寫 AI、生產力與 Web3，並帶領 4 位寫手：從選題發想、內容規劃到寫作全程主導，經營 8 個以上的管道，Telegram 社群和 X 追蹤者各約 500 人。",
      "設計贊助方案並推動內容變現：建立 3 級贊助方案，承接 Amber Group、Matrixport 等業者的業配內容，也和 Zombit 合辦 STEPN 線上 AMA。",
      "舉辦 2 場線下投資交流會：採口碑邀請制，把參加者導回線上社群。",
    ],
  },
  {
    company: "台灣區塊鏈大學聯盟",
    role: "監事",
    period: "2019/06 – 至今",
    location: "台灣",
  },
  {
    company: "WOO Network",
    role: "Marketing Associate",
    period: "2021/09 – 2022/01",
    location: "遠端",
    highlights: [
      "從零建立交易所的中文部落格：規劃內容方向和發文節奏，寫了 50 篇文章，累積 10,000 次以上的瀏覽。",
      "經營約 1,000 人的中文 Telegram 社群：設計並上線 Telegram Bot（歡迎訊息、偵測關鍵字自動給 CTA），提高社群黏度和每日活躍人數。",
      "規劃並主辦 KOL Private Dinner：邀請 30–50 位一線中文區 KOL，建立長期合作關係，後來促成 3 次曝光或合作。",
    ],
  },
  {
    company: "YuStar Limit",
    role: "Full-Stack Engineer",
    period: "2018/09 – 2020/05",
    location: "台灣",
    highlights: [
      "獨立從零開發外籍勞工仲介媒合平台：以 PHP Laravel 完成全端開發，上線後有 3–5 家仲介在用。仲介可以上傳並管理勞工資料、篩選名單，也能查詢每批勞工需要準備的文件。",
      "串接銀行系統、建立線上繳費流程：勞工入境後的費用，可以由本人或仲介透過平台產生繳費單完成繳款。",
    ],
  },
  {
    company: "DEXON",
    role: "Campus Ambassador",
    period: "2019/02 – 2019/06",
    location: "台灣",
    highlights: [
      "舉辦 2 場區塊鏈開發者活動：在台南好想工作室和高科大各辦一場，每場約 50 人，教參加者撰寫智能合約和部署發幣合約。",
      "在 2–3 所大學推廣台灣自研公鏈 DEXON，並參與技術寫作團隊的內容撰寫和修訂。",
    ],
  },
];

export const cv = {
  en: {
    lang: "en",
    name: "Panda Tseng",
    tagline: "Operations Lead · People & Ops · AI Adoption",
    summary: summaryEn,
    experience: experienceEn,
    achievements: achievementsEn,
    education: educationEn,
    skills: skillsEn,
    labels: { experience: "Experience", achievements: "Achievements", education: "Education", skills: "Skills" },
    boardRole: "Board Supervisor",
  },
  zh: {
    lang: "zh-Hant",
    name: "曾暐傑 Panda Tseng",
    tagline: "營運主管 · 人資 · AI 導入",
    summary:
      "在 Web3 新創有 4 年以上的營運與人資經驗：在 TONX 和創辦人一起把團隊從 10 人建到 50 人，由我主導招募，並負責 US$22.5M 跨國合作協議的法務與談判，把簽約從 2 個月縮到 3 週。有全端工程背景，能寫 PRD、帶工程團隊交付產品，也把 AI Agent 和知識庫導入團隊的日常工作。擅長在工程、產品與商務之間溝通協調，把從零開始的職能建成能獨立運作的流程和團隊。",
    experience: experienceZh,
    achievements: [
      { title: "國際區塊鏈奧林匹亞（IBCOL）亞軍", year: "2019 · 香港" },
      { title: "第六屆清華大學創業競賽 區塊鏈組冠軍", year: "2019 · 新竹" },
      { title: "BTSC 青年創新創業競賽 亞軍", year: "2019 · 台中" },
      { title: "APP 行動創新競賽 iOS 組冠軍", year: "2018 · 台中" },
      { title: "中國大學生計算機設計大賽 行動應用組 季軍", year: "2018 · 浙江" },
      { title: "海洋創新創業競賽 季軍", year: "2018 · 高雄" },
      { title: "高科大金融科技競賽 佳作", year: "2018 · 高雄" },
    ],
    education: [{ school: "國立高雄科技大學", degree: "資訊管理系 學士", period: "2014/09 – 2018/06" }],
    skills: [
      { group: "區塊鏈與 Web3", items: ["DeFi 協議", "智能合約", "Web3 整合"] },
      { group: "開發", items: ["全端", "後端", "iOS", "CLI 工具"] },
      { group: "營運", items: ["人資", "財務會計", "流程設計", "內容策略"] },
      { group: "AI 與自動化", items: ["Agent 系統", "LLM 流程", "工作流程自動化"] },
    ],
    labels: { experience: "經歷", achievements: "獲獎", education: "學歷", skills: "技能" },
    boardRole: "監事",
  },
} as const satisfies Record<CvLang, unknown>;

export const { experience } = cv.en;
