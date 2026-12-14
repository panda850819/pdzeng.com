// Workers Static Assets html_handling redirects extensionless paths to their trailing-slash form with a 307
import { apexTarget, unbuiltWritingTarget, workCaseTarget } from "../redirects.js";

const isEnglishPage = (pathname, res) =>
  (pathname === "/en/" || pathname.startsWith("/en/")) && res.status === 200 && (res.headers.get("content-type") ?? "").includes("text/html");

const withEnglishLang = (res) =>
  new HTMLRewriter()
    .on("html", {
      element(el) {
        el.setAttribute("lang", "en");
      },
    })
    .transform(res);

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const target = apexTarget(pathname) ?? workCaseTarget(pathname);
    if (target) return Response.redirect(target, 301);
    const res = await env.ASSETS.fetch(request);
    if (res.status === 404) {
      const unbuilt = unbuiltWritingTarget(pathname);
      if (unbuilt) return Response.redirect(unbuilt, 301);
    }
    if (isEnglishPage(pathname, res)) return withEnglishLang(res);
    if (res.status !== 307) return res;
    return new Response(res.body, { status: 308, headers: res.headers });
  },
};
