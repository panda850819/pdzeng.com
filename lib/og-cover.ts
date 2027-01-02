import { readFileSync } from "node:fs";
import { join } from "node:path";

export const coverImage = (file: "og-cover.png" | "og-cover-en.png") =>
  new Response(new Uint8Array(readFileSync(join(process.cwd(), "lib", file))), {
    headers: { "Content-Type": "image/png" },
  });
