# Dirty Mangotini — portfolio and daily blog

Mango's personal portfolio and daily blog. Built on Freebuff's `portfolio` starter (site design and routing) with the `blog` starter's ideas for the blog section (dated post pages, index, RSS, sitemap, reading progress and share-card meta).

## What is here

- **Portfolio** (`/`): every live GitHub Pages site, with live and source links, plus "Also on GitHub" for public repos that are not Pages sites.
- **Project pages** (`/work/:slug`): written from each repo's README.
- **About** (`/about`) and **Contact** section.
- **Blog** (`/blog`, `/blog/:slug`): one post per day, newest first, with category tabs (All, App updates, AI, Notes).
- **RSS** (`/rss.xml`), **sitemap** (`/sitemap.xml`) and `robots.txt` come from the Worker.

## Run it

```sh
bun install
bun run dev          # dev server
bun run typecheck
bun test
bun run build        # dist/client + dist/portfolio/index.js
```

## Daily blog

Posts live in `content/posts/YYYY-MM-DD.json`. `scripts/build-blog.mjs` writes:

- `public/blog/posts.json` — the full list, read by the live site and RSS.
- `src/data/posts.generated.ts` — the bundled fallback.

`scripts/blog.mjs` writes one post for the UK date:

1. Reads GitHub Releases for `willow-period-tracker`, `story-forge-android`, `second-brain-android`, `mango-city`, `nhs-provider-atlas` and `tesco-reduced-to-clear`. Release notes come from `CHANGELOG.md` when a repo has one, then from the release body.
2. Reads public AI RSS feeds: OpenAI, Google DeepMind, Google AI, Mistral, Hugging Face, MIT Technology Review, Ars Technica, The Verge, TechCrunch AI, Wired AI and The Decoder.
3. Does a research pass over Hacker News top stories and arXiv (cs.AI, cs.LG) for AI and machine learning items.
4. Keeps only items dated inside the window (from the last post's date to the end of the target day), with their real links.
5. Writes the post with App updates, AI watch and Research picks sections. If nothing real is found, the post is short and says so.
6. No paid key is needed. If `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, `OPENAI_BASE_URL`) is set, a model writes the title, intro and one factual note per item from the gathered text only.

`.github/workflows/daily-blog.yml` runs every day at 06:00 UTC (06:00 UK in winter, 07:00 UK in summer). It runs the two scripts, commits the new post and pushes.

**How a post goes live without a new deploy:** the Worker's `/api/posts`, `/rss.xml` and `/sitemap.xml` read `public/blog/posts.json` from the public GitHub repo (`dirtymangotini-byte/mango-portfolio`, branch `main`) and fall back to the bundled posts if GitHub cannot be reached. So the push from the workflow publishes the post. A Freebuff Sites deploy is only needed when the code changes. An optional `FREEBUFF_DEPLOY_HOOK` repo secret can trigger a deploy hook too.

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

`deploy.json` points at the build output. Run `bun run build`, then deploy with the Sites tools.
