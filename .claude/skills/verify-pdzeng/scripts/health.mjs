export function pidGone(pid) {
  try {
    process.kill(pid, 0);
    return null;
  } catch (e) {
    return e.code === "EPERM" ? null : `wrangler pid ${pid} gone`;
  }
}

export async function homeProblem(url, buildId, timeoutMs = 5000) {
  try {
    const res = await fetch(`${url}/`, { signal: AbortSignal.timeout(timeoutMs) });
    const body = await res.text();
    if (!res.ok) return `GET / answered ${res.status}`;
    if (!body.includes(buildId)) return `GET / does not serve build ${buildId}`;
    return null;
  } catch (e) {
    return `GET / failed: ${e.message}`;
  }
}

export function watchInstance({ pid, url, buildId, onDown, intervalMs = 1000, httpStrikes = 2, httpTimeoutMs = 3000 }) {
  let strikes = 0;
  let busy = false;
  let stopped = false;
  const stop = () => {
    stopped = true;
    clearInterval(timer);
  };
  const timer = setInterval(async () => {
    if (busy || stopped) return;
    busy = true;
    const gone = pidGone(pid);
    const problem = gone ?? (await homeProblem(url, buildId, httpTimeoutMs));
    busy = false;
    if (stopped) return;
    strikes = problem ? strikes + 1 : 0;
    if (gone || strikes >= httpStrikes) {
      stop();
      onDown(problem);
    }
  }, intervalMs);
  timer.unref();
  return stop;
}
