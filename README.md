# Dirty Mangotini — portfolio and daily blog

Mango's personal portfolio and daily blog. Built on Freebuff's `portfolio` starter (site design and routing) with the `blog` starter's ideas for the blog section (dated post pages, index, RSS, sitemap, reading progress and share-card meta).

- **Portfolio** (`/`): every live GitHub Pages site, with live and source links, plus "Also on GitHub" for public repos that are not Pages sites.
- **Project pages** (`/work/:slug`): written from each repo's README.
- **About** (`/about`) and **Contact** section.
- **Blog** (`/blog`, `/blog/:slug`): one post per day, newest first, with tabs (All, App updates, AI, Notes).
- **RSS** (`/rss.xml`), **sitemap** (`/sitemap.xml`) and `robots.txt` come from the Worker.

## Run it

```sh
bun install
bun run dev
bun run typecheck
bun test
bun run build        # dist/client + dist/portfolio/index.js
```

## Daily blog

Posts live in `content/posts/YYYY-MM-DD.json`. `scripts/build-blog.mjs` writes `public/blog/posts.json` (read by the live site and RSS) and `src/data/posts.generated.ts` (bundled fallback).

`scripts/blog.mjs` writes one post for the UK date:

1. Reads GitHub Releases for `willow-period-tracker`, `story-forge-android`, `second-brain-android`, `mango-city`, `nhs-provider-atlas` and `tesco-reduced-to-clear`. Release notes come from `CHANGELOG.md` when a repo has one, then from the release body. If the GitHub API rate limit is hit, it falls back to the public releases Atom feed.
2. Reads public AI RSS feeds: OpenAI, Google DeepMind, Google AI, MIT Technology Review, Ars Technica, Hugging Face and The Verge.
3. Keeps only items dated inside the window (from the last post's date to the end of the target day), with their real links.
4. Writes the post. If nothing real is found, the post is short and says so.
5. No paid key is needed. If `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, `OPENAI_BASE_URL`) is set, a model writes the title, intro and one factual note per item from the gathered text only.

`.github/workflows/daily-blog.yml` runs every day at 06:00 UTC (06:00 UK in winter, 07:00 UK in summer). It runs the two scripts, commits the new post and pushes.

**How a post goes live without a new deploy:** the Worker's `/api/posts`, `/rss.xml` and `/sitemap.xml` read `public/blog/posts.json` from this public repo (`dirtymangotini-byte/mango-portfolio`, branch `main`) and fall back to the bundled posts if GitHub cannot be reached. So the push from the workflow publishes the post. A Freebuff Sites deploy is only needed when the code changes. An optional `FREEBUFF_DEPLOY_HOOK` repo secret can trigger a deploy hook too.

## Add or edit a post by hand

```sh
node scripts/post.mjs list
node scripts/post.mjs new --title "My title" --kind ai --text "First paragraph" --url https://example.com
node scripts/post.mjs edit 2026-12-24
node scripts/post.mjs remove 2026-12-24
node scripts/build-blog.mjs
```

Then commit and push. Manual posts are marked `generated: "manual"`. The daily script will not overwrite an existing date unless run with `--force`.

## Deploy with Freebuff Sites

`deploy.json` points at the build output. Run `bun run build`, then deploy with the Sites tools. Live site: https://dirty-mangotini-portfolio-daily-blog-hm0zp0.freebuff.site
