"use client";

import { useEffect, useState } from "react";
import { ui, type Locale } from "@/lib/i18n";

const isDark = () => {
  const root = document.documentElement;
  return root.dataset.theme ? root.dataset.theme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
};

// The stored choice lives in localStorage("theme"); with nothing stored the system preference wins.
export function ThemeToggle({ locale = "zh" }: { locale?: Locale }) {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const sync = () => setDark(isDark());
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    sync();
    window.addEventListener("themechange", sync);
    scheme.addEventListener("change", sync);
    return () => {
      window.removeEventListener("themechange", sync);
      scheme.removeEventListener("change", sync);
    };
  }, []);

  const toggle = () => {
    const next = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    window.dispatchEvent(new Event("themechange"));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={ui[locale].themeLabel}
      aria-pressed={dark ?? undefined}
      className="theme-btn"
    >
      {ui[locale].theme}
    </button>
  );
}
