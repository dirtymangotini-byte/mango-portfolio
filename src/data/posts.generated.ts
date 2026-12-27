// Generated
import type { Post } from './blog'

export const bundledPosts: Post[] = [
  {
    "slug": "2026-12-27--willow-period-tracker--1.9.0",
    "date": "2026-12-27",
    "title": "Willow 1.9.0: what's new",
    "dek": "Three changes this time, all about keeping your data in your own hands.",
    "kind": "updates",
    "intro": "Willow Period Tracker 1.9.0 is out.",
    "article": [
      "Three changes this time, all about keeping your data in your own hands.",
      "There is one clinician summary now, in Settings, then Data and backup, then Share and export, then Clinic PDF. I removed the second copy and both links that led to it, so there is one way to make it and no way to land on a different one by accident.",
      "You can also save an encrypted backup off the phone. Pick Save encrypted backup, set a passphrase twice, then choose where the file goes: a cloud drive, a memory card or a folder. Everything in it is encrypted with AES-256-GCM, with a key built from your passphrase. The file name and the date are not hidden. If you lose the passphrase, that file cannot be opened, and that includes me.",
      "The in-app updater is stricter as well. After it downloads an update, it checks the package name, the version code and the signing certificate against the app on your phone. If any of them do not match, it deletes the file and says so, instead of offering to install. A different key, an unsigned file or an older build all get refused.",
      "378 unit tests pass, lint passes, and the emulator journey passes on API 36. I have not run this on a real phone yet. The download that should be refused was covered by unit tests, not by hand."
    ],
    "sections": [
      {
        "heading": "What\u2019s new",
        "intro": "What changed in this version.",
        "items": [
          {
            "title": "Willow Period Tracker 1.9.0",
            "meta": "Willow Period Tracker \u00b7 v1.9.0 \u00b7 released 2026-12-27",
            "url": "https://github.com/dirtymangotini-byte/willow-period-tracker/releases/tag/v1.9.0",
            "source": "CHANGELOG.md",
            "text": "Three changes this time, all about keeping your data in your own hands.",
            "bullets": []
          }
        ]
      }
    ],
    "sources": [
      {
        "title": "Willow Period Tracker 1.9.0",
        "url": "https://github.com/dirtymangotini-byte/willow-period-tracker/releases/tag/v1.9.0",
        "source": "CHANGELOG.md"
      }
    ],
    "generated": "auto",
    "model": "none",
    "synthesis": "hand-written"
  },
  {
    "slug": "2026-12-27--story-forge-android--0.3.0",
    "date": "2026-12-27",
    "title": "Story Forge 0.3.0: what's new",
    "dek": "This release is about planning a chapter before you write it.",
    "kind": "updates",
    "intro": "Story Forge 0.3.0 is out.",
    "article": [
      "This release is about planning a chapter before you write it.",
      "The scene and sequel planner is the main addition. Plan a scene with a goal, a conflict and a setback, then plan the sequel: the reaction, the dilemma and the decision. Those plans go into the chapter prompt, so the writing starts from your plan instead of a blank page.",
      "Try-fail cycles let you track attempts toward a goal and how each one ended. The app counts the fails before the win, and it points out a goal that is won too easily, which usually means the chapter has no tension in it.",
      "There is also a promise and payoff register. Note a promise set up in a chapter and tie it to the chapter that pays it off. The continuity check now warns about promises that were never paid off.",
      "The database moved from 2 to 3 for the new tables, and existing stories keep every row. Settings has a What's new screen that works offline, newest first, and the repo has a CHANGELOG.md built from the same text.",
      "The JVM unit tests and the API 36 emulator journey pass before a release is made. I have not opened it on a phone yet."
    ],
    "sections": [
      {
        "heading": "What\u2019s new",
        "intro": "What changed in this version.",
        "items": [
          {
            "title": "Story Forge 0.3.0",
            "meta": "Story Forge \u00b7 v0.3.0 \u00b7 released 2026-12-27",
            "url": "https://github.com/dirtymangotini-byte/story-forge-android/releases/tag/v0.3.0",
            "source": "CHANGELOG.md",
            "text": "This release is about planning a chapter before you write it.",
            "bullets": []
          }
        ]
      }
    ],
    "sources": [
      {
        "title": "Story Forge 0.3.0",
        "url": "https://github.com/dirtymangotini-byte/story-forge-android/releases/tag/v0.3.0",
        "source": "CHANGELOG.md"
      }
    ],
    "generated": "auto",
    "model": "none",
    "synthesis": "hand-written"
  },
  {
    "slug": "2026-12-27--stargate-mod--0.12.0",
    "date": "2026-12-27",
    "title": "Chevron 0.12.0: what's new",
    "dek": "This release is about proving the mod is whole, rather than adding to it.",
    "kind": "updates",
    "intro": "Chevron 0.12.0 is out.",
    "article": [
      "This release is about proving the mod is whole, rather than adding to it.",
      "I wrote a small audit tool that walks every registry: blocks, items, mobs, recipes, loot tables, blockstates, language keys, model references and the raw JSON. It fails loudly when something is registered and never finished, and I now run it before every release.",
      "Running it across every version turned up the usual gaps. Every block needs a loot table, a blockstate and a block item. Every item needs a recipe or a place to be found in the world, and the ores plus the Abydos sand and sandstone cover that. Every mob needs a spawn egg, and every item and entity needs a language key.",
      "I rewrote the README, CHANGELOG and CREDITS so they describe the mod as it is now, rather than as it grew.",
      "No new third-party code. The reuse is the same as v0.5.0: Bren-Reforged Unofficial (MIT) for gun patterns, and Simple Planes (LGPL-3.0, with the adapted part staying LGPL-3.0) for seats and pilot input. CREDITS.md lists what I looked at and rejected, with the reason.",
      "What you can do in 0.12.0. Build the Stargate and the Pegasus Stargate, with the DHD, address book and iris. Dial 7, 8 or 9 symbols on the nine-slot dial screen. Nine chevrons needs a ZPM with 10% charge and uses 10% of it, and the gate tells you plainly when the address is wrong or the ZPM is missing.",
      "There are nine gate worlds, each with its own sky: Abydos, Chulak, Dakara, Cimmeria, Langara, Lantea, Othala, Celestis and Destiny.",
      "Plus the SGC base blocks, naquadah, trinium and naquadria ores and blocks, the reactor multiblock, the generator, transport rings and the city shield.",
      "Weapons, armour and devices: P90, MP5, Staff Weapon, Zat'nik'tel, Ribbon Device, Goa'uld Healing Device, Asgard Beaming Device, SGC armour, ZPM and crystals.",
      "I have not done a full survival run in a game client yet. The registry checks all pass. If something breaks in play, open an issue on the repo."
    ],
    "sections": [
      {
        "heading": "What\u2019s new",
        "intro": "What changed in this version.",
        "items": [
          {
            "title": "Chevron 0.12.0",
            "meta": "Chevron \u00b7 v0.12.0 \u00b7 released 2026-12-27",
            "url": "https://github.com/dirtymangotini-byte/stargate-mod/releases/tag/v0.12.0",
            "source": "GitHub Releases",
            "text": "This release is about proving the mod is whole, rather than adding to it.",
            "bullets": []
          }
        ]
      }
    ],
    "sources": [
      {
        "title": "Chevron 0.12.0",
        "url": "https://github.com/dirtymangotini-byte/stargate-mod/releases/tag/v0.12.0",
        "source": "GitHub Releases"
      }
    ],
    "generated": "auto",
    "model": "none",
    "synthesis": "hand-written"
  },
  {
    "slug": "2026-12-27--slingshot-launcher--2.0.29",
    "date": "2026-12-27",
    "title": "Slingshot 2.0.29: what's new",
    "dek": "All nine problems from the last round of phone testing are fixed, in one release.",
    "kind": "updates",
    "intro": "Slingshot 2.0.29 is out.",
    "article": [
      "All nine problems from the last round of phone testing are fixed, in one release.",
      "Labels show in full now. Folder and app names wrap onto a second line and shrink the text to fit, instead of cutting off with three dots, and the grid stays lined up.",
      "The update check can run by itself. The update page has a new setting: off, every day, every week or every month. When a check finds a newer build it sends a notification that opens the update page, and it never downloads or installs on its own.",
      "News is calmer. A swipe up or down on the News and Messages pages no longer opens the drawer or the notification shade, and double taps and long presses do nothing there. Home pages behave as before. Drag on the chip row and it scrolls sideways, while the story list still scrolls up and down. Search is gone from News. Cards without a picture are plain text now, with no grey placeholder, and image picking is better: it reads the article page when the feed has no picture, which is what caught the Guardian stories.",
      "The message centre has one switch instead of two, and it does both jobs: read messages and show the Messages page. Messages that arrived before the switch was on are listed from the 48-hour archive. If the permission is missing, the page says so and offers the buttons to fix it. The duplicate Messages row in Which apps to include is gone.",
      "Every settings row has a proper icon now, Integrations and App rules included.",
      "490 unit tests pass and the CI run passes on an emulator. I have not run it on the phone yet. Check the drawer labels, the news swipes and chips, and the message centre."
    ],
    "sections": [
      {
        "heading": "What\u2019s new",
        "intro": "What changed in this version.",
        "items": [
          {
            "title": "Slingshot 2.0.29",
            "meta": "Slingshot \u00b7 v2.0.29 \u00b7 released 2026-12-27",
            "url": "https://github.com/dirtymangotini-byte/slingshot-launcher/releases/tag/v2.0.29",
            "source": "GitHub Releases",
            "text": "All nine problems from the last round of phone testing are fixed, in one release.",
            "bullets": []
          }
        ]
      }
    ],
    "sources": [
      {
        "title": "Slingshot 2.0.29",
        "url": "https://github.com/dirtymangotini-byte/slingshot-launcher/releases/tag/v2.0.29",
        "source": "GitHub Releases"
      }
    ],
    "generated": "auto",
    "model": "none",
    "synthesis": "hand-written"
  },
  {
    "slug": "2026-12-27--second-brain-android--0.4.0",
    "date": "2026-12-27",
    "title": "Second Brain 0.4.0: what's new",
    "dek": "The big change is search by meaning. Second Brain now carries embeddings on the phone, so a search for gardening finds the note about your tomatoes even when that word is nowhere in it. Keyword search works as before, the search screen shows which mode you are in, and the index builds in the background and says when it is only part done.",
    "kind": "updates",
    "intro": "Second Brain 0.4.0 is out.",
    "article": [
      "The big change is search by meaning. Second Brain now carries embeddings on the phone, so a search for gardening finds the note about your tomatoes even when that word is nowhere in it. Keyword search works as before, the search screen shows which mode you are in, and the index builds in the background and says when it is only part done.",
      "You can also write and ask without a key. Choose On this phone (no key) in Settings, then AI, and run Test. Brain dump and Ask your notes then run on the phone, in aeroplane mode too. On a phone without memory to spare it says so plainly and falls back instead of failing quietly. Own-key providers are still there.",
      "There is a new Review screen: tasks that are due, open loops, notes gone stale, and notes still sitting in the Inbox. It is a small place to clear the backlog.",
      "The database moved to version 3 with a migration that keeps your notes, and the app now carries its CHANGELOG.md, so What's new works offline, newest first, back to 0.1.0.",
      "101 unit tests, lint and the debug build pass, and 12 instrumented tests pass on an API 36 emulator. I have not tried it on the phone, and real calls to the three own-key providers are untested."
    ],
    "sections": [
      {
        "heading": "What\u2019s new",
        "intro": "What changed in this version.",
        "items": [
          {
            "title": "Second Brain 0.4.0",
            "meta": "Second Brain \u00b7 v0.4.0 \u00b7 released 2026-12-27",
            "url": "https://github.com/dirtymangotini-byte/second-brain-android/releases/tag/v0.4.0",
            "source": "CHANGELOG.md",
            "text": "The big change is search by meaning. Second Brain now carries embeddings on the phone, so a search for gardening finds the note about your tomatoes even when that word is nowhere in it. Keyword search works as before, the search screen shows which mode you are in, and the index builds in the background and says when it is only part done.",
            "bullets": []
          }
        ]
      }
    ],
    "sources": [
      {
        "title": "Second Brain 0.4.0",
        "url": "https://github.com/dirtymangotini-byte/second-brain-android/releases/tag/v0.4.0",
        "source": "CHANGELOG.md"
      }
    ],
    "generated": "auto",
    "model": "none",
    "synthesis": "hand-written"
  },
  {
    "slug": "2026-12-24--willow-period-tracker--1.8.0",
    "date": "2026-12-24",
    "title": "Willow 1.8.0: what's new",
    "dek": "This one is mostly about the everyday things that are easy to forget.",
    "kind": "product",
    "intro": "Willow Period Tracker 1.8.0 is out.",
    "article": [
      "This one is mostly about the everyday things that are easy to forget.",
      "There is a pill pack now. Set a start date and a pack size, mark Took it or Skipped once a day, and you get a pack summary and a streak that does not flatter you.",
      "You can also add a contraception renewal: an implant, IUD or coil, injection, patch or ring, with the date it needs renewing, and a reminder 7 days before. Willow never guesses how long a method lasts.",
      "Hygiene reminders cover a cup, pad, tampon or disc, at an interval you set. A tampon reminder always shows the toxic shock safety line and its source, because that one matters.",
      "Smaller things. A sex note beside Protected, Unprotected and Solo. A home screen calendar widget with recorded days and estimated period and fertile days, which shows nothing when a forecast is refused and no period words in discreet mode. And the discreet notification switches now apply to every notification.",
      "Settings has a What's new screen that works offline, and the repo has a CHANGELOG.md with the same text."
    ],
    "sections": [
      {
        "heading": "What\u2019s new",
        "intro": "What changed in this version.",
        "items": [
          {
            "title": "Willow Period Tracker 1.8.0",
            "meta": "Willow Period Tracker \u00b7 v1.8.0 \u00b7 released 2026-12-24",
            "url": "https://github.com/dirtymangotini-byte/willow-period-tracker/releases/tag/v1.8.0",
            "source": "GitHub Releases",
            "text": "This one is mostly about the everyday things that are easy to forget.",
            "bullets": []
          }
        ]
      }
    ],
    "sources": [
      {
        "title": "Willow Period Tracker 1.8.0",
        "url": "https://github.com/dirtymangotini-byte/willow-period-tracker/releases/tag/v1.8.0",
        "source": "GitHub Releases"
      }
    ],
    "generated": "auto",
    "model": "none",
    "synthesis": "hand-written"
  }
]
