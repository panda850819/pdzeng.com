import { spawn } from "node:child_process";
import { once } from "node:events";

const PLAYWRIGHT_STDIO = ["ignore", "pipe", "pipe", "pipe", "pipe"];
const REPLY_TIMEOUT_MS = 3000;

for (let i = 0; i < 3; i += 1) {
  const dead = spawn("true", { stdio: PLAYWRIGHT_STDIO });
  for (const stream of dead.stdio) stream?.resume?.();
  await once(dead, "close");
}

const live = spawn("sh", ["-c", "cat <&3 >&4"], { stdio: PLAYWRIGHT_STDIO });
const reply = once(live.stdio[4], "data").then(String);
Bun.gc(true);
await Bun.sleep(50);
live.stdio[3].write("ping");
const got = await Promise.race([reply, Bun.sleep(REPLY_TIMEOUT_MS).then(() => "nothing")]);
live.kill("SIGKILL");
console.log(`live child answered ${got}`);
process.exit(got === "ping" ? 0 : 1);
