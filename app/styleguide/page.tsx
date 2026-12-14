import type { Metadata } from "next";
import { Icon } from "@/components/icon";

export const metadata: Metadata = { title: "Styleguide", robots: { index: false } };

const colors = [
  ["olive", "bg-olive"],
  ["cream", "bg-cream border border-line"],
  ["neon", "bg-neon"],
  ["canvas", "bg-canvas border border-line"],
  ["ink", "bg-ink"],
  ["muted", "bg-muted"],
  ["faint", "bg-faint"],
  ["bamboo", "bg-bamboo"],
  ["line", "bg-line"],
  ["surface", "bg-surface border border-line"],
  ["surface-strong", "bg-surface-strong"],
] as const;

const typeScale = [
  ["text-3xl", "40", "Display — 選單大字"],
  ["text-display", "40–72", "Hero — 首頁主標"],
  ["text-2xl", "24→36", "頁標題"],
  ["text-xl", "20→28", "區塊標題"],
  ["text-lg", "20", "導言、條目標題"],
  ["text-base", "16", "內文 body copy"],
  ["text-sm", "14", "次要文字、導覽、按鈕"],
  ["text-xs", "12", "日期、標籤、mono"],
] as const;

const spaceScale = [
  ["1 · 4", "w-1"],
  ["2 · 8", "w-2"],
  ["3 · 12", "w-3"],
  ["4 · 16", "w-4"],
  ["6 · 24", "w-6"],
  ["8 · 32", "w-8"],
  ["12 · 48", "w-12"],
  ["16 · 64", "w-16"],
  ["24 · 96", "w-24"],
  ["block 32→64", "w-block"],
  ["section 80→144", "w-section"],
] as const;

const iconNames = ["arrow-up-right", "arrow-right", "menu", "list", "grid"] as const;

const motion = [
  ["fast 120", "duration-(--duration-fast)"],
  ["base 200", "duration-(--duration-base)"],
  ["slow 320", "duration-(--duration-slow)"],
  ["long 700", "duration-(--duration-long)"],
  ["out", "duration-(--duration-slow) ease-out"],
  ["linear", "duration-(--duration-slow) ease-linear"],
] as const;

export default function Styleguide() {
  return (
    <div className="page space-y-16" lang="en">
      <section>
        <h1 className="display-tracking font-display text-2xl font-bold">Styleguide</h1>
        <p className="mt-2 text-muted">Olive-black, cream, and bamboo — tokens and primitives.</p>
      </section>

      <section aria-labelledby="sg-color">
        <h2 id="sg-color" className="mb-4 font-display text-lg font-medium">Color</h2>
        {["t1", "t2"].map((pair) => (
          <div key={pair} className={`${pair} mb-4 flex flex-wrap gap-4 rounded-lg bg-canvas p-4`}>
            {colors.map(([name, cls]) => (
              <div key={name} className="w-24">
                <div className={`h-16 rounded-md ${cls}`} />
                <p className="mt-2 text-xs text-faint">{name}</p>
              </div>
            ))}
          </div>
        ))}
        <p className="text-sm text-muted">t1 is the page pair, t2 the inverted band; dark mode swaps them, the names stay.</p>
      </section>

      <section aria-labelledby="sg-font">
        <h2 id="sg-font" className="mb-4 font-display text-lg font-medium">Fonts</h2>
        <ul className="space-y-2">
          <li className="font-display text-xl">display — Mona Sans · 標題與介面</li>
          <li className="font-body text-xl">body — PingFang TC / Noto Sans TC · 中文內文</li>
          <li className="font-serif text-xl">serif — Instrument Serif · lockup only</li>
          <li className="font-mono text-xl">mono — system mono · 2026-12-14</li>
        </ul>
      </section>

      <section aria-labelledby="sg-type">
        <h2 id="sg-type" className="mb-4 font-display text-lg font-medium">Type</h2>
        <dl className="space-y-3">
          {typeScale.map(([token, size, use]) => (
            <div key={token} className="grid grid-cols-[6rem_1fr] items-baseline gap-4">
              <dt className="font-mono text-xs text-faint">
                {token}
                <br />
                {size}
              </dt>
              <dd className={`${token} font-display`}>{use}</dd>
            </div>
          ))}
        </dl>
        <p lang="zh" className="mt-6 max-w-[65ch] text-base">
          中文內文 base — 行高 1.75（relaxed），不加字距。混排英文 words 時由瀏覽器換行。
        </p>
        <p className="mt-2 text-sm text-muted">Line height: 1 · tight 1.3 · snug 1.4 · normal 1.6 · relaxed 1.75 — weight: 400 · 500 · 700 · 900</p>
      </section>

      <section aria-labelledby="sg-space">
        <h2 id="sg-space" className="mb-4 font-display text-lg font-medium">Spacing</h2>
        <dl className="space-y-2">
          {spaceScale.map(([name, cls]) => (
            <div key={name} className="grid grid-cols-[6rem_1fr] items-center gap-4">
              <dt className="font-mono text-xs text-faint">{name}</dt>
              <dd className={`h-3 rounded-xs bg-bamboo ${cls}`} />
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="sg-icon">
        <h2 id="sg-icon" className="mb-4 font-display text-lg font-medium">Icons</h2>
        <ul className="flex flex-wrap gap-6 text-xl">
          {iconNames.map((name) => (
            <li key={name} className="flex flex-col items-center gap-2">
              <Icon name={name} />
              <span className="font-mono text-xs text-faint">{name}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">24-unit grid, 1em (follows the type step), stroke 2, round caps, currentColor.</p>
      </section>

      <section aria-labelledby="sg-motion">
        <h2 id="sg-motion" className="mb-4 font-display text-lg font-medium">Motion</h2>
        <ul className="flex flex-wrap gap-4">
          {motion.map(([label, cls]) => (
            <li key={label}>
              <button type="button" className={`rounded-md border border-line bg-surface px-4 py-2 font-mono text-xs transition-transform hover:translate-x-6 ${cls}`}>
                {label}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">Easing: standard · out · linear. Hover to compare; reduced motion turns them all off.</p>
      </section>

      <section aria-labelledby="sg-buttons">
        <h2 id="sg-buttons" className="mb-4 font-display text-lg font-medium">Buttons</h2>
        <div className="flex flex-wrap gap-4">
          <button className="rounded-full bg-bamboo px-6 py-3 text-sm font-medium text-canvas transition-transform duration-(--duration-fast) active:scale-95">
            Primary
          </button>
          <button className="bg-surface border border-line rounded-full px-6 py-3 text-sm text-muted transition-colors duration-(--duration-fast) [@media(hover:hover)]:hover:text-ink">
            Quiet
          </button>
        </div>
      </section>

      <section aria-labelledby="sg-tags">
        <h2 id="sg-tags" className="mb-4 font-display text-lg font-medium">Tags</h2>
        <div className="flex flex-wrap gap-2">
          {["defi", "ai", "ops", "note"].map((t) => (
            <span key={t} className="bg-surface border border-line rounded-full px-3 py-1 text-xs text-muted">
              {t}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
