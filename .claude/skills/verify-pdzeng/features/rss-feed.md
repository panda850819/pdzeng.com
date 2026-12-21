# RSS feed

`/rss.xml` lists every Substack essay, newest first. Each `<item>`'s `<link>` and `<guid>` are the essay's page on this site (`https://pdzeng.com/writing/<slug>/`), and it has a short summary in `<description>` and, when the sync has stored it, the essay's full Substack HTML in `<content:encoded>`, so feed readers show the whole post.

## Sub-features

- `rss-xml`: the response is 200 and parses as XML. `<rss>` declares `xmlns:content="http://purl.org/rss/1.0/modules/content/"`.
- `rss-link`: `<link>` and `<guid>` both equal `https://pdzeng.com/writing/<slug>/` (slug rule in `essay-page.md`); no item points at Substack.
- `rss-alternate`: every HTML page's `<head>` has `<link rel="alternate" type="application/rss+xml" href="https://pdzeng.com/rss.xml" title="Panda Zeng — Writing">` (`tests/e2e-writing.test.js`).
- `rss-summary`: `<description>` equals the essay's `description` in `content/writing-sources.json`.
- `rss-fulltext`: `<content:encoded>` equals the essay's entry in `content/writing-fulltext.json`, keyed by the Substack id (the post URL). The HTML is wrapped in CDATA, and any `]]>` inside it is split across two sections. An essay without stored full text has no `<content:encoded>`.

## How to get to it (user POV)

- Subscribe to `https://pdzeng.com/rss.xml` in a feed reader.
- The home page footer links `/rss.xml`.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.
- `content/writing-fulltext.json` has an entry for every Substack essay. Today there are 10.

- **Fetch.** `fetch(URL + "/rss.xml")` returns 200.
- **Parse.** In the page, `new DOMParser().parseFromString(xml, "application/xml")` has no `parsererror`.
- **Content.** For every essay in `writing-sources.json`, the item whose `link` and `guid` are its page on this site has `content:encoded` text equal to its `writing-fulltext.json` entry and `description` equal to its summary.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/rss-feed.mjs`. It writes 3 PASS lines; the last one reports how many items carry full text, their shortest and longest length, and the first item's link.

## Gotchas

- The served `Content-Type` is `application/xml`: Workers Static Assets types `out/rss.xml` by its extension, and the static export drops the route's `application/rss+xml` header. This predates full text and readers accept it.
- The file is large (about 630 KB with 10 essays). Don't capture it as a screenshot or an ARIA snapshot; assert on the parsed items.
- `writing-fulltext.json` is read only by `app/rss.xml/route.ts` and `lib/essays.ts` (the essay pages). `tests/rss.test.js` fails if anything else in `app/`, `components/` or `lib/` imports it.
- The sync never clears stored full text: an essay the feed stops returning keeps its old copy. A feed with no full text at all, or an essay left with no full text, fails the run.
- Changing `<guid>` from the Substack URL to the page here made feed readers show the 10 essays once more as new items when this shipped.
