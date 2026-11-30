import { ARTICLE_LIST, apexTarget, blogHostTarget } from "../redirects.js";

export default {
  fetch(request) {
    const url = new URL(request.url);
    const target = url.hostname === "blog.pdzeng.com" ? blogHostTarget(url.pathname) : apexTarget(url.pathname);
    return Response.redirect(target ?? ARTICLE_LIST, 301);
  },
};
