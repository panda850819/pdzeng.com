const XBIRD_LINES = [
  "xbird whoami",
  'xbird search "from:example" -n 10',
  "xbird bookmarks -n 20 --json",
  'xbird tweet "hello from xbird"',
];

function TerminalCover() {
  return (
    <div className="cover cover-terminal" aria-hidden="true">
      {XBIRD_LINES.map((line) => (
        <p key={line}>
          <span className="cover-prompt">$</span> {line}
        </p>
      ))}
    </div>
  );
}

function VoiceCover() {
  return (
    <div className="cover cover-voice" aria-hidden="true">
      <p className="cover-head">說話，就變成文字。</p>
      <p className="cover-sub">macOS / iOS · WhisperKit</p>
      <div className="cover-wave">
        {[6, 14, 24, 34, 22, 40, 28, 16, 30, 12, 20, 8].map((h, i) => (
          <span key={i} style={{ height: `${h}px` }} />
        ))}
      </div>
    </div>
  );
}

function BrandCover() {
  return (
    <div className="cover cover-brand" aria-hidden="true">
      <p className="cover-word">WalkinCat</p>
      <p className="cover-sub">AI · 生產力 · Web3</p>
    </div>
  );
}

const COVERS: Record<string, () => React.JSX.Element> = {
  xbird: TerminalCover,
  Murmur: VoiceCover,
  WalkinCat: BrandCover,
};

export function ProjectCover({ title }: { title: string }) {
  const Cover = COVERS[title];
  return Cover ? (
    <Cover />
  ) : (
    <div className="cover cover-plain" aria-hidden="true">
      <p className="cover-word">{title}</p>
    </div>
  );
}
