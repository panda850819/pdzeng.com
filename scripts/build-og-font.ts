import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { OG_FONT_CHARS, OG_FONT_FILE, ogCardChars } from "../lib/ai-cost/og-cards";

const TRUETYPE_AGENT = "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1";

const ascii = Array.from({ length: 0x7e - 0x20 + 1 }, (_, i) => String.fromCharCode(0x20 + i));
const chars = [...new Set([...ascii, ...ogCardChars()])].sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!).join("");

const api = `https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@700&text=${encodeURIComponent(chars)}`;
const css = await (await fetch(api, { headers: { "User-Agent": TRUETYPE_AGENT } })).text();
const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
if (!url) throw new Error(`Google Fonts returned no TrueType file for Noto Sans TC 700:\n${css}`);
const res = await fetch(url);
if (!res.ok) throw new Error(`Noto Sans TC 700 download failed with ${res.status}`);
const font = new Uint8Array(await res.arrayBuffer());

mkdirSync(dirname(OG_FONT_FILE), { recursive: true });
writeFileSync(OG_FONT_FILE, font);
writeFileSync(OG_FONT_CHARS, `${chars}\n`);
console.log(`${OG_FONT_FILE}: ${font.byteLength} bytes, ${[...chars].length} characters`);
