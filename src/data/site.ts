// Everything about Mango lives here. The pages read from this file.
// Project facts come from each public GitHub repository and its README.

export const GITHUB = 'https://github.com/dirtymangotini-byte'
export const SITE_URL = 'https://dirtymangotini-byte.github.io'

export const site = {
  name: 'Dirty Mangotini',
  shortName: 'Mango',
  role: 'Data engineer and developer',
  location: 'United Kingdom',
  timezone: 'Europe/London',
  email: 'dirtymangotini@gmail.com',
  github: GITHUB,
  intro:
    'I build data pipelines, dashboards and apps. Python and React for data work, Kotlin for Android, and small web games when the idea needs one.',
  marquee: ['Data engineering', 'Python pipelines', 'React dashboards', 'FastAPI', 'SQLite and Supabase', 'Android apps'],
  socials: [
    { label: 'GitHub', href: GITHUB },
    { label: 'Email', href: 'mailto:dirtymangotini@gmail.com' },
    { label: 'GitHub Pages home', href: 'https://dirtymangotini-byte.github.io/' },
  ],
}

export interface Project {
  slug: string
  title: string
  category: string
  year: string
  cover: string
  tint: string
  summary: string
  stack: string[]
  live: string
  repo: string
  body: string[]
  size: 'large' | 'small'
  screenshots?: string[]
}

export const projects: Project[] = [
  {
    slug: 'nhs-provider-atlas',
    title: 'NHS Provider Atlas',
    category: 'Data engineering and dashboard',
    year: '2026',
    cover: '/images/covers/nhs-provider-atlas.svg',
    tint: '#dce6f2',
    summary: 'One database for every NHS provider in England, plus national statistics, in a React dashboard and a read-only FastAPI service.',
    stack: ['Python', 'SQLite', 'FastAPI', 'React', 'TypeScript', 'Leaflet', 'Recharts'],
    live: 'https://dirtymangotini-byte.github.io/nhs-provider-atlas/',
    repo: 'https://github.com/dirtymangotini-byte/nhs-provider-atlas',
    body: [
      'I joined 325,225 NHS England providers with 35,086 Care Quality Commission ratings and added 2.3 million facts from 14 NHS England statistics work areas into one tidy schema.',
      'A Python pipeline downloads, parses and joins ODS reports, CQC data and published statistics. Loads are idempotent, each batch records the source file checksum, and every fact keeps its source. FastAPI serves the same data as a read-only API with OpenAPI docs.',
      'The React and TypeScript dashboard runs on GitHub Pages with no API and no network at run time: a map, a searchable directory, trust pages, standards, an NHS at a glance view, pressure and flow screens, downloads and freshness tracking.',
      'The collection layer is a separate repo, nhs-public-data. It runs every UK morning and commits updated outputs only when they change.',
    ],
    size: 'large',
  },
  {
    slug: 'property-data-platform',
    title: 'Property Data Platform',
    category: 'Data platform and dashboard',
    year: '2026',
    cover: '/images/covers/property-data-platform.svg',
    tint: '#e7e1d3',
    summary: 'A UK property data pipeline: collector, SQLite price history, analysis, FastAPI service and a five-screen React dashboard.',
    stack: ['Python', 'SQLite', 'FastAPI', 'React', 'Vite', 'TanStack Query', 'Leaflet', 'Recharts'],
    live: 'https://dirtymangotini-byte.github.io/property-data-platform/',
    repo: 'https://github.com/dirtymangotini-byte/property-data-platform',
    body: [
      'The Python collector parses the JSON Rightmove embeds in its pages and writes listings, media and every price or status change into SQLite. The analysis layer calculates gross yields, area summaries, price history, stamp duty and deal returns, then renders a Markdown report.',
      'FastAPI exposes the results as typed, read-only endpoints. The React dashboard uses TanStack Query, Leaflet and Recharts across overview, search, listing detail, deal calculator and report screens.',
      'A static build exports the same API responses to JSON, so all five screens run on GitHub Pages. The deal calculator mirrors the API rules in the browser.',
      'Every listing in the live demo is fictional. The repo states plainly that the demo must not be used for real property decisions.',
    ],
    size: 'small',
  },
  {
    slug: 'tesco-reduced-to-clear',
    title: 'Tesco Reduced to Clear',
    category: 'Data collection and static app',
    year: '2026',
    cover: '/images/covers/tesco-reduced-to-clear.svg',
    tint: '#e3ead9',
    summary: 'A read-only price history and clearance tracker for one Tesco store, with a daily scan and a static browser page.',
    stack: ['Python', 'JavaScript', 'GitHub Actions', 'Static site'],
    live: 'https://dirtymangotini-byte.github.io/tesco-reduced-to-clear/',
    repo: 'https://github.com/dirtymangotini-byte/tesco-reduced-to-clear',
    body: [
      'I use the public JSON gateway that tesco.com pages call. It builds a saved price history for online products at New Malden Extra and a Reduced to Clear list, without scraping HTML or needing a login.',
      'The latest full-store scan in the README (18 December 2026) reached 36,413 products, and 2,402 products had a live Reduced to Clear promotion. The browser page shows the latest snapshot, price drops, saved price charts, a watchlist and a store trip list.',
      'A GitHub Actions workflow runs once a day at 06:17 UTC, scans the store, rebuilds the page data and commits new snapshots. The page says next to the data what its limits are: price history starts when a scan was saved, and in-store shelf reductions that never reach tesco.com cannot be seen.',
    ],
    size: 'small',
  },
  {
    slug: 'mango-city',
    title: 'Mango City',
    category: 'Web game with Supabase backend',
    year: '2026',
    cover: '/images/covers/mango-city.svg',
    tint: '#dbe6da',
    summary: 'A multiplayer landlord tycoon in the browser: real London venues, share slices, rent from daily footfall and a daily world tick.',
    stack: ['React', 'TypeScript', 'Supabase', 'Postgres', 'GitHub Pages'],
    live: 'https://dirtymangotini-byte.github.io/mango-city/',
    repo: 'https://github.com/dirtymangotini-byte/mango-city',
    body: [
      'Mango City is my browser take on the landlord tycoon formula, with its own code, look, name and data. London is drawn as a schematic map of 90 real venues from OpenStreetMap.',
      'Players buy and sell share slices, collect daily rent from footfall, pay running costs, upgrade venues, make offers and climb area, city and world leaderboards. A daily tick moves prices, pays rent and runs the computer rivals.',
      'The architecture is a static React build on GitHub Pages with a Supabase Postgres backend, row-level security for signed-in players and a daily world tick. The live demo runs in demo mode in the browser until a Supabase project is connected.',
    ],
    size: 'large',
  },
  {
    slug: 'freight-baron',
    title: 'Freight Baron',
    category: 'Browser game and Android app',
    year: '2026',
    cover: '/images/covers/freight-baron.svg',
    tint: '#e9e2d6',
    summary: 'An idle transport tycoon in the browser. Link towns, buy vehicles, research upgrades and go public.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Android'],
    live: 'https://dirtymangotini-byte.github.io/freight-baron/',
    repo: 'https://github.com/dirtymangotini-byte/freight-baron',
    body: [
      'Freight Baron is a browser transport tycoon with no build step: plain HTML, CSS and JavaScript. Link towns, run lorries and trains, carry freight and passengers, and grow the towns you serve.',
      'Vehicles load at the dock, travel real distances and pay when they arrive. Demand moves prices, rivals take the lanes you ignore, research unlocks new vehicles, and towns offer short-term subsidies on open lanes.',
      'The repo also ships an Android build, published as a GitHub Release with its own release notes.',
    ],
    size: 'small',
  },
  {
    slug: 'chevron',
    title: 'Chevron',
    category: 'Minecraft mod',
    year: '2026',
    cover: '/images/covers/chevron.svg',
    tint: '#1b1b1f',
    summary: 'A Stargate mod for Minecraft: gates, dials and travel between worlds.',
    stack: ['Java', 'Minecraft Forge/Fabric', 'Gradle'],
    live: 'https://github.com/dirtymangotini-byte/stargate-mod/releases',
    repo: 'https://github.com/dirtymangotini-byte/stargate-mod',
    body: [
      'Chevron is my Stargate mod for Minecraft: stargate blocks that dial and open wormholes to other worlds.',
      'It runs the full Stargate set: Stargate, Pegasus Stargate, DHD, Address Book and Iris; 7-, 8- and 9-symbol dialling; a nine-slot dial screen. Nine-chevron dialling needs a ZPM at 10% charge and uses 10%; a wrong nine-chevron address gives a clear message.',
      'Nine gate worlds to travel to: Abydos, Chulak, Dakara, Cimmeria, Langara, Lantea, Othala, Celestis and Destiny. Plus SGC base blocks, naquadah, trinium and naquadria ores and blocks, a reactor multiblock, generator, transport rings and a city shield.',
      "Weapons, armour and devices: P90, MP5, Staff Weapon, Zat'nik'tel, Ribbon Device, Goa'uld Healing Device, Asgard Beaming Device, SGC armour, ZPM and crystals.",
      'The v0.12.0 release was a completion pass: I wrote tools/audit_registry.py to audit every registered block, item, mob, recipe, loot table, blockstate, language key, model reference and JSON file, and ran a final registry and survival pass so every block has a loot table, blockstate and block item, every item has a recipe or a world mining source, and every mob has a spawn and drop check. I also rewrote the README, CHANGELOG and CREDITS. There is no new third-party code; reuse is unchanged from v0.5.0: Bren-Reforged Unofficial (MIT) for gun patterns and Simple Planes (LGPL-3.0) for seat and pilot patterns, with the adapted part staying LGPL-3.0.',
      'There is no live demo or screenshot here yet: the mod runs inside Minecraft, which needs a local game client. The cover above is the project mark, not a screenshot.',
    ],
    size: 'small',
    screenshots: [],
  },
  {
    slug: 'slingshot',
    title: 'Slingshot',
    category: 'Android launcher',
    year: '2026',
    cover: '/images/covers/slingshot.svg',
    tint: '#eef2f7',
    summary: 'A free, open source Android home app that recreates the Nova Launcher way of working. A fork of Lawnchair 16-beta.',
    stack: ['Java', 'Android'],
    live: 'https://github.com/dirtymangotini-byte/slingshot-launcher/releases',
    repo: 'https://github.com/dirtymangotini-byte/slingshot-launcher',
    body: [
      'Slingshot is a free, open source Android home app (launcher). It recreates the Nova Launcher way of working, as a fork of Lawnchair 16-beta.',
      'It is an Android app, so there is no browser demo. Screenshots need a phone; none are included here yet.',
    ],
    size: 'small',
    screenshots: [],
  },
  {
    slug: 'willow',
    title: 'Willow Period Tracker',
    category: 'Android app',
    year: '2026',
    cover: '/images/covers/willow.svg',
    tint: '#f0e4d6',
    summary: 'A private, offline period and cycle tracker for Android. Kotlin, Jetpack Compose, Material 3, Room and DataStore. No account, no ads, no tracking.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room', 'DataStore', 'Android'],
    live: 'https://github.com/dirtymangotini-byte/willow-period-tracker/releases',
    repo: 'https://github.com/dirtymangotini-byte/willow-period-tracker',
    body: [
      'Willow is a private, offline period and cycle tracker for Android. It stores everything on the phone in an encrypted database, with no account, no ads and no tracking.',
      'Features include a scrollable calendar, predictions, pill pack tracking, contraception renewals, hygiene reminders and encrypted backups.',
      'It is an Android app, so there is no browser demo. Screenshots need a phone; none are included here yet.',
    ],
    size: 'large',
    screenshots: [],
  },
  {
    slug: 'second-brain',
    title: 'Second Brain',
    category: 'Android app',
    year: '2026',
    cover: '/images/covers/second-brain.svg',
    tint: '#e7e1d3',
    summary: 'A private, phone-first Android notebook with local notes, tasks, search, exports and in-app updates. Version 0.3.0 adds an optional AI layer that uses your own key.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room', 'Android'],
    live: 'https://github.com/dirtymangotini-byte/second-brain-android/releases',
    repo: 'https://github.com/dirtymangotini-byte/second-brain-android',
    body: [
      'Second Brain is a private, phone-first Android notebook. Notes, tasks, tags, pin and archive, a daily note and full-text search, all stored locally.',
      'Exports as Markdown zip, plain text zip or a JSON backup. An in-app updater checks GitHub Releases.',
      'Version 0.3.0 adds an optional AI layer that uses your own key.',
      'It is an Android app, so there is no browser demo. Screenshots need a phone; none are included here yet.',
    ],
    size: 'small',
    screenshots: [],
  },
  {
    slug: 'story-forge',
    title: 'Story Forge',
    category: 'Android app',
    year: '2026',
    cover: '/images/covers/story-forge.svg',
    tint: '#dbe6da',
    summary: 'An offline-first Android novel-writing app. Stories live in Room; AI features use your own key with OpenAI-compatible, Anthropic or Gemini providers.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room', 'Android'],
    live: 'https://github.com/dirtymangotini-byte/story-forge-android/releases',
    repo: 'https://github.com/dirtymangotini-byte/story-forge-android',
    body: [
      'Story Forge is an offline-first Android novel-writing app. Stories live in Room; AI features use your own key with OpenAI-compatible, Anthropic or Gemini providers.',
      'It includes a chapter editor with version history, beat sheets, continuity checks and scene and sequel planning.',
      'It is an Android app, so there is no browser demo. Screenshots need a phone; none are included here yet.',
    ],
    size: 'small',
    screenshots: [],
  },
  {
    slug: 'last-time',
    title: 'LastTime',
    category: 'Android app',
    year: '2026',
    cover: '/images/covers/last-time.svg',
    tint: '#e6f0e4',
    summary: 'A small open-source Android app that tracks how long ago you last did a thing, with Due today and Fine lists, one-tap reset with Undo, per-item history and JSON export and import.',
    stack: ['Kotlin', 'Jetpack Compose', 'Android'],
    live: 'https://github.com/dirtymangotini-byte/last-time-android/releases',
    repo: 'https://github.com/dirtymangotini-byte/last-time-android',
    body: [
      'LastTime tracks how long ago you last did a thing: changing the water filter, descaling the kettle, backing up the phone, calling your nan. You give each item a name and a repeat interval.',
      'The app splits the list into Due today and Fine, colours items amber and red as the day gets close, and resets an item with one tap, with Undo. Each item keeps its own history. Items and history export and import as JSON.',
      'It is GPL-3.0 and local only: no account, no ads, no analytics, no cloud.',
      'It is an Android app, so there is no browser demo. Screenshots need a phone; none are included here yet.',
    ],
    size: 'small',
    screenshots: [],
  },
  {
    slug: 'plain-timer',
    title: 'Plain Timer',
    category: 'Android app',
    year: '2026',
    cover: '/images/covers/plain-timer.svg',
    tint: '#e8e2d6',
    summary: 'A Pomodoro focus timer that is only a timer: big countdown, editable lengths, local history with today and week totals, and a JSON backup. No account, ads, streak, score, advice or cloud.',
    stack: ['Kotlin', 'Jetpack Compose', 'Android'],
    live: 'https://github.com/dirtymangotini-byte/plain-timer-android/releases',
    repo: 'https://github.com/dirtymangotini-byte/plain-timer-android',
    body: [
      'Plain Timer is a Pomodoro focus timer that is only a timer. A big countdown, the phase, Start, Pause, Stop and Reset, Skip, and dots showing where you are in the set of four focus sessions before a long break. All lengths are editable.',
      'It keeps a plain local History of finished focus sessions with today and this-week totals, and a JSON backup. Nothing else: no account, no ads, no streak, no score, no advice, no AI, no cloud.',
      'It is an Android app, so there is no browser demo. Screenshots need a phone; none are included here yet.',
    ],
    size: 'small',
    screenshots: [],
  },
  {
    slug: 'photo-declutter',
    title: 'Photo Declutter',
    category: 'Android app',
    year: '2026',
    cover: '/images/covers/photo-declutter.svg',
    tint: '#e4e8f0',
    summary: 'A free, open-source Android app for clearing out a phone photo library: duplicates, near-duplicates, bursts, blurry shots, screenshots and saved chat images, with a swipe deck, Review and Android\'s own delete dialog.',
    stack: ['Kotlin', 'Jetpack Compose', 'Android'],
    live: 'https://github.com/dirtymangotini-byte/photo-declutter-android/releases',
    repo: 'https://github.com/dirtymangotini-byte/photo-declutter-android',
    body: [
      'Photo Declutter finds duplicates, near-duplicates and bursts with a best-guess keeper, blurry shots, screenshots and saved chat images.',
      'You go through them in a swipe deck with Undo, or mark them and open Review, which shows the count and the space it will free. Deleting uses Android\'s own system confirmation dialog.',
      'All the comparison work runs on the phone, on small preview images, in the background, with progress saved. Google Photos cloud-only items are never listed or deleted.',
      'It is an Android app, so there is no browser demo. Screenshots need a phone; none are included here yet.',
    ],
    size: 'small',
    screenshots: [],
  },
  {
    slug: 'warranty-keeper',
    title: 'Warranty Keeper',
    category: 'Android app',
    year: '2026',
    cover: '/images/covers/warranty-keeper.svg',
    tint: '#e8e4d6',
    summary: 'A free, open-source Android app that keeps receipts and warranty end dates in one place, with two photo slots and a reminder before the cover runs out.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room', 'Android'],
    live: 'https://github.com/dirtymangotini-byte/warranty-keeper-android/releases',
    repo: 'https://github.com/dirtymangotini-byte/warranty-keeper-android',
    body: [
      'Warranty Keeper keeps receipts and warranty end dates in one place. Each item has a name, a shop, a price, an end date and two photo slots (the receipt and the item label), taken with the phone camera or picked from the gallery.',
      'It shows In warranty and Expired tabs, soonest first, and can send one reminder per item at 7, 14, 30 or 60 days before it ends, so a person can claim before the cover runs out.',
      'Everything is local: no account, no cloud, no analytics, no ads. A zip backup keeps the photos with the data.',
      'It is an Android app, so there is no browser demo. Screenshots need a phone; none are included here yet.',
    ],
    size: 'small',
    screenshots: [],
  },
]

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug)

// Public repos that are not GitHub Pages sites. Listed in "Also on GitHub".
export const moreRepos = [
  {
    name: 'nhs-public-data',
    title: 'NHS public data',
    description: 'The Python collection layer behind the NHS Provider Atlas. It gathers NHS England, CQC, NHSBSA, ONS, UKHSA and other public health data into a raw layer and one tidy Parquet dataset with source links and checksums.',
    stack: 'Python · Parquet · GitHub Actions',
    href: 'https://github.com/dirtymangotini-byte/nhs-public-data',
  },
  {
    name: 'org-gtd',
    title: 'Org GTD',
    description: 'An Org mode GTD todo tracker as a Chrome extension, with GTD views, keys and toolbar capture.',
    stack: 'JavaScript · Chrome extension',
    href: 'https://github.com/dirtymangotini-byte/org-gtd',
  },
  {
    name: 'regexp-download-organizer-firefox',
    title: 'RegExp Download Organizer',
    description: 'A Firefox add-on that files downloads into folders using ordered regex rules, with a test panel for any download.',
    stack: 'JavaScript · Firefox add-on',
    href: 'https://github.com/dirtymangotini-byte/regexp-download-organizer-firefox',
  },
]

export const services = [
  {
    title: 'Data engineering',
    body: 'Python pipelines that collect, parse, join and load public data. Idempotent upserts, checksums, audit tables and a tidy schema. See NHS public data and the NHS Provider Atlas.',
  },
  {
    title: 'Data analysis and dashboards',
    body: 'Analysis written from the data, then dashboards that show it clearly. React and TypeScript, with Leaflet maps, Recharts charts and static builds that run with no server.',
  },
  {
    title: 'Backend development',
    body: 'Read-only FastAPI services over SQLite, typed endpoints and OpenAPI docs, plus Supabase Postgres with row-level security for live apps like Mango City.',
  },
  {
    title: 'Frontend and Android apps',
    body: 'Static React sites on GitHub Pages, plain HTML and CSS when that is enough, and private Android apps in Kotlin and Jetpack Compose.',
  },
]

export const about = {
  headline: ['Data pipelines,', 'dashboards and', 'apps that ship'],
  lead: 'I am Mango, a developer who works across the whole path from a public data source to a page someone can use.',
  paragraphs: [
    'My work starts with data. I collect public datasets, normalise them into one schema and keep the source and checksum beside every row. The NHS Provider Atlas shows the result: a Python pipeline, SQLite, a FastAPI service and a React dashboard that runs on GitHub Pages with no server.',
    'I also build the apps around the data. That includes a Tesco price tracker that scans once a day, Mango City with a Supabase backend, browser games, a Stargate Minecraft mod called Chevron, and private Android apps in Kotlin and Jetpack Compose: Willow, Story Forge and Second Brain.',
    'Everything on this site links to a public repository or a live demo. The dev log records work on the projects and each release.',
  ],
  facts: [
    ['Based in', 'United Kingdom'],
    ['Focus', 'Python, React, TypeScript, Kotlin, SQL'],
    ['Hosts', 'GitHub Pages'],
    ['Currently', 'Building NHS public data tools, Android apps and browser games'],
  ],
}
