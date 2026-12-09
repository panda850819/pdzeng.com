// Workers Static Assets html_handling redirects extensionless paths to their trailing-slash form with a 307
import { apexTarget, pausedTarget } from "../redirects.js";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const target = apexTarget(pathname);
    if (target) return Response.redirect(target, 301);
    const paused = pausedTarget(pathname);
    if (paused) return Response.redirect(paused, 302);
    const res = await env.ASSETS.fetch(request);
    if (res.status !== 307) return res;
    return new Response(res.body, { status: 308, headers: res.headers });
  },
};
