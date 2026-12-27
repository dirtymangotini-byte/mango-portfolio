# Dirty Mangotini — portfolio and blog

Mango's personal portfolio and blog. Built on Freebuff's `portfolio` starter (site design and routing) with the `blog` starter's ideas for the blog section (dated post pages, index, RSS, sitemap, reading progress and share-card meta).

## What is here

- **Portfolio** (`/`): every live GitHub Pages site, with live and source links, plus "Also on GitHub" for public repos that are not Pages sites.
- **Project pages** (`/work/:slug`): written from each repo's README.
- **About** (`/about`) and **Contact** section.
- **Blog** (`/blog`, `/blog/:slug`): occasional posts about Mango's own work and real discoveries, newest first, with category tabs (All, App updates, AI, Notes).
- **RSS** (`/rss.xml`), **sitemap** (`/sitemap.xml`) and `robots.txt` come from the Worker.

## Run it

```sh
bun install
bun run dev          # dev server
bun run typecheck
bun test
bun run build        # dist/client + dist/portfolio/index.js
```

## Blog

The blog is occasional. Posts are about Mango's own work (NHS provider atlas, Slingshot launcher, Willow, Second Brain, Story Forge, Freight Baron, Mango City, the Chevron Stargate mod), cool things found in the data or in the build, and cool discoveries from the news when they genuinely matter. There is no daily quota and no filler.

Posts live in `content/posts/YYYY-MM-DD.json`. `scripts/build-blog.mjs` writes:

- `public/blog/posts.json` — the full list, read by the live site and RSS.
- `src/data/posts.generated.ts` — the bundled fallback.

Posts are added by hand (see below). The daily generation job is gone: `.github/workflows/daily-blog.yml` no longer runs on a schedule and no longer runs `scripts/blog.mjs` or `scripts/product-blog.mjs`. It only rebuilds the index, RSS and sitemap on manual dispatch.

**How a post goes live without a new deploy:** the Worker's `/api/posts`, `/rss.xml` and `/sitemap.xml` read `public/blog/posts.json` from the public GitHub repo (`dirtymangotini-byte/mango-portfolio`, branch `main`) and fall back to the bundled posts if GitHub cannot be reached. So a push publishes the post. A Freebuff Sites deploy is only needed when the code changes. An optional `FREEBUFF_DEPLOY_HOOK` repo secret can trigger a deploy hook too.

## Add or edit a post by hand

```sh
node scripts/post.mjs list
node scripts/post.mjs new --title "My title" --kind ai --text "First paragraph" --url https://example.com
node scripts/post.mjs edit 2026-12-24
node scripts/post.mjs remove 2026-12-24
node scripts/build-blog.mjs
```

Then commit and push. Manual posts are marked `generated: "manual"`. There is no daily script any more, so a hand-written post is never overwritten automatically.

## Deploy with Freebuff Sites

`deploy.json` points at the build output. Run `bun run build`, then deploy with the Sites tools.
