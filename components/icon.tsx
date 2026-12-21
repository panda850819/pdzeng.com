const PATHS = {
  "arrow-up-right": "M7 17 17 7M8 7h9v9",
  "arrow-right": "M5 12h14m-7-7 7 7-7 7",
  "arrow-left": "M19 12H5m7 7-7-7 7-7",
  menu: "M3 8h18M10 16h11",
  list: "M4 6h16M4 12h16M4 18h16",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
} as const;

export function Icon({ name, className }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg className={className ? `icon ${className}` : "icon"} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
