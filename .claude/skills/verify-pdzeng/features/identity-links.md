# Identity links

Panda's personal profiles (X, LinkedIn, Telegram, Instagram `panda8.19`, Threads `@panda8.19`) come from `socials` in `lib/site-links.ts`. They show in the header menu's 找我 list, the footer's 找我 column and the /about/ 聯絡 section, each opening in a new tab with `rel="me noreferrer"` so profile sites can confirm the two-way link. The same list feeds the JSON-LD Person `sameAs` on `/` and `/about/`, and the Profiles line of `/llms.txt`. WalkinCat's Instagram `walkincat2020` is the brand's account, not a personal one: it is never in `socials` or `sameAs`, and shows only on /projects as a separate link beside the WalkinCat card (project frontmatter `instagram`).

## Sub-features

- `identity-socials`: header and footer on `/` and `/en/` link every `socials` entry with `rel="me noreferrer"` and `target="_blank"`.
- `identity-structured`: Person `sameAs` and the llms.txt Profiles line include Instagram and Threads, and nothing with `walkincat2020`.
- `identity-llms-now`: the `- Now:` line under Person in `/llms.txt` is built from `AVAILABILITY` (`lib/home-data.ts`) and `nowByLocale` (`lib/now-data.ts`), so it starts with the availability sentence on `/en/` and lists every item on `/en/now/`.
- `identity-about-contact`: `/about/` and `/en/about/` 聯絡 / Contact sections list every social with `rel="me noreferrer"`; at 390px they wrap without horizontal overflow.
- `identity-brand-instagram`: on `/projects/` and `/en/projects/`, the WalkinCat `li` holds two sibling links, `a.proj-tile` to `https://walkincat.org/` and `a.proj-social` to `https://www.instagram.com/walkincat2020/` (`rel="noreferrer"`, at least 44px tall); no link nests.

## How to get to it (user POV)

- Scroll to the footer of any page, or open the menu (`開啟選單`) below 640px.
- Open `/about/` and scroll to 聯絡.
- Open `/projects/` and look under the WalkinCat card.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Socials.** On `/` and `/en/`, read `header.site-header ul.social a` and `footer.foot a`; every `socials` href is there with `rel="me noreferrer"` and `target="_blank"`; `a[href*="walkincat2020"]` count is 0.
- **Structured data.** Parse the Person JSON-LD on `/`; `sameAs` contains both personal URLs and no `walkincat2020`. `GET /llms.txt` and split the `- Profiles:` line on ` · `; same check.
- **Now line.** `GET /llms.txt`, take the `- Now:` line that is not a URL. It starts with the first sentence of `.hero .avail` on `/en/` and contains every item title shown on `/en/now/`.
- **About.** On `/about/` and `/en/about/`, every `socials` href is in `section[aria-labelledby="about-contact"]` with `rel="me noreferrer"`. At 390×844, `scrollWidth - innerWidth` is at most 0.
- **Projects.** On `/projects/` and `/en/projects/`, the `li` that has `a.proj-tile[href="https://walkincat.org/"]` has links `[walkincat.org, instagram.com/walkincat2020]` in that order; `a a` is 0.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/identity-links.mjs`. It writes 10 PASS lines into `identity-links/` with `about-contact-zh`, `about-contact-en`, `projects-walkincat-zh`, `projects-walkincat-en` and `about-contact-390` captures and an empty `console-errors.txt`.

## Gotchas

- The header's 找我 list lives in the menu sheet, which is hidden at 1280px; read its attributes, don't click it there.
- Do not click the profile links: they go to real sites. Assert `href`, `rel` and `target`.
