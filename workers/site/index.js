// Workers Static Assets html_handling redirects extensionless paths to their trailing-slash form with a 307
import { apexTarget, workCaseTarget } from "../redirects.js";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const target = apexTarget(pathname) ?? workCaseTarget(pathname);
    if (target) return Response.redirect(target, 301);
    const res = await env.ASSETS.fetch(request);
    if (res.status !== 307) return res;
    return new Response(res.body, { status: 308, headers: res.headers });
  },
};
