# Dispatch Save Viewer, Choices Tracker & Trophy Audit — SDN Records Department

[![Live site](https://img.shields.io/badge/open%20in%20browser-SDN%20Records-f0b429.svg)](https://vander-x.github.io/sdn_records_department/)
[![License: MIT](https://img.shields.io/badge/license-MIT-2ea44f.svg)](LICENSE)
[![Tests](https://github.com/vander-x/sdn_records_department/actions/workflows/test.yml/badge.svg)](https://github.com/vander-x/sdn_records_department/actions/workflows/test.yml)
![No upload](https://img.shields.io/badge/save%20stays-local-2ea44f.svg)

**Your save file, pulled for review.** SDN Records Department is a free, local-only **Dispatch save viewer** that turns your `SaveSlot0.sav` into a proper personnel file: verified endings, relationships, a 36-trophy audit, your playstyle read, a choice planner, and every dialogue choice from **Episodes 1–8 — including Episode 6**.

No download, no account, no backend. Drop the `.sav`, get the receipts. HR is already pretending not to be impressed.

**[Open in browser →](https://vander-x.github.io/sdn_records_department/)** · **[Screenshots](#screenshots)** · **[Privacy](#privacy)** · **[FAQ](#faq)**

> Fan-made, unofficial, read-only. Not affiliated with or endorsed by AdHoc Studio. It does not edit saves or unlock Steam/PSN achievements.

## Screenshots

![SDN Records Department — Personnel File overview](assets/img/screenshots/overview.webp)

| Profile Analysis (Run Debrief + Replay Radar) | Interpersonal |
|---|---|
| ![Profile Analysis tab with Run Debrief and Replay Radar](assets/img/screenshots/profile-analysis.webp) | ![Interpersonal tab](assets/img/screenshots/interpersonal.webp) |

| Dialogue Choices | Choice Planner |
|---|---|
| ![Dialogue Choices with scene stills and context](assets/img/screenshots/dialogue-choices.webp) | ![Choice Planner with scene thumbnails and picked badges](assets/img/screenshots/choice-planner.webp) |

| Trophy Case | PT-BR interface |
|---|---|
| ![Trophy Case audit](assets/img/screenshots/trophy-case.webp) | ![Portuguese translated dialogue choices](assets/img/screenshots/pt-br.webp) |

## Open the file

1. Go to **[vander-x.github.io/sdn_records_department](https://vander-x.github.io/sdn_records_department/)** — or run `python3 -m http.server 8000` in this folder.
2. Drop in **`SaveSlot0.sav`** (`SaveSlot1.sav`–`SaveSlot3.sav` also work).
3. Pick your language at the top: **🇧🇷 PT / 🇺🇸 EN**.

**Where is my Dispatch save?**

| Platform | Folder |
|---|---|
| Windows | `%LOCALAPPDATA%\Dispatch\Saved\SaveGames\` |
| Steam / Proton / Steam Deck | `<SteamLibrary>/steamapps/compatdata/2592160/pfx/drive_c/users/steamuser/AppData/Local/Dispatch/Saved/SaveGames/` |

## What's in the folder

- **Dialogue Choices with memory** — every picked option, with speaker, preceding line, scene stills, lightbox, search, speaker/episode filters, rarity sort, and transcript coverage. Duplicate option IDs are resolved by node; missing lines are labeled, never invented.
- **Profile Analysis that actually reads the run** — verified Hero/Antihero **20-point** gates, Mentor **40**, Sweet Exit **5**, Visi outcome, romance flags, impulse/trust meters, rarest picks with HR roasts, a what-if simulator, and a rerollable HR verdict.
- **Post-game debrief** — a **Run Debrief** card with ending/route/Shroud/team/persona/trophy/catalog-seen tiles (e.g. 14/36 trophies, 148/488 options seen), a **Replay Radar** with your major forks vs. the other branch and untested options, a collapsible **Run in 8 Scenes** recap with stills, and an **Ending & Route Archive** checklist.
- **Player Persona (MBTI-inspired, fan-made)** — a playstyle read with four transparent axes, sample sizes, confidence tags, and a `?` when the save lacks data. Gameplay entertainment, not a clinical test.
- **Trophy Case — all 36 official trophies** — audits story choices, career rank, hero progression, shift records, and more against the save. Each trophy is **Earned**, **Locked**, or **Not in save** with the evidence shown. Not a Steam/PSN sync.
- **Choice Planner + Spoiler Guard** — browse every catalog option with **PICKED / UNTESTED** badges, then hide anything past the episode you've reached. Perfect for replays without getting spoiled.
- **Career Milestones · Interpersonal · Official Use Only** — collapsible episode folders with evidence photos; romance route banner, hearts and milestones; searchable raw stats with filters, sorting, and click-to-copy.
- **Share it without sharing your save** — node-aware permalink, JSON export, Markdown dossier, printable PDF view, **PNG share card**, and local two-save comparison.
- **Actually local** — parsing runs in your browser with `File` + `DataView`. No analytics, no external fonts, no server seeing your file. PWA/offline ready.
- **Full PT-BR** — interface, dynamic analysis, HR verdicts, trophies, Player Persona, ticker/toasts, and the game's choice/context dialogue from Dispatch's official `pt-BR` PO localization. `pt-BR` browsers start in Portuguese.

## Verified, not vibes

The rules were checked against extracted game data, not scraped from a guide:

| Rule | Verified value |
|---|---|
| Robert ending | Hero **≥ 20** → True Hero; Antihero **≥ 20** → Antihero; both under 20 → Everyman |
| Visi hero path | `NV_RobertMentorCounter >= 40` + Good/Bad override resolution |
| Sweet Exit gate | `NV_SweetExitCounter >= 5` |
| Blazer / Invisigal romance | Save flags (`BV_104 Kissed Blazer`, `BV_Chosen Invisigal`, `BV_BackedOutBlazer`, `BV_Leaned In`) |

Catalog scale: **426 unique choice IDs** (488 node options), **189 nodes**, **137 contexts**, **500 official pt-BR game lines**, **122 trophy strings**, **402 global pick-rate samples** (snapshot 2026-12-16).

```bash
npm test          # catalog, parser, personality, trophies, persona, pt-BR
npm run test:browser  # Chrome smoke: tabs, planner, spoiler guard, PNG, flags selector
```

Tests cover duplicate-node decoding, unknown option IDs, legacy + node-aware permalinks, exclusive trophy branches, missing gameplay records, full pt-BR coverage, post-game debrief/replay helpers, and browser smoke. CI runs both suites on every push.

## Privacy

- Save files never leave your browser; there is no backend receiving them.
- No analytics, no third-party scripts, no external runtime fonts.
- Permalinks encode tracked stats + choice IDs (not the `.sav`, but still shareable profile data). Exports are generated locally.
- [robots.txt](robots.txt) + [sitemap.xml](sitemap.xml) keep the GitHub Pages site crawl-friendly.

## Known limitations

- Read-only; no save editing, repair, or Steam/PSN integration.
- Target format: PC Unreal Engine 4.27 GVAS saves. Modded/future/platform-specific saves may not parse.
- Some events aren't stored in the save (hacking timers, per-call odds, healing counts, live community-choice percentages) and stay **Not in save**. The Tactician ending isn't modeled.
- Three EP8 QTE placeholder nodes share an unmapped key; placeholders are hidden by default.
- Raw stat keys and some proper names/speaker names remain as stored in the save.

## Tech & layout

Static HTML/CSS/ES modules — no build step, no runtime framework.

```text
index.html, app.js, styles.css    app shell, renderers, interactions, print CSS
gvas_parser/                      GVAS reader, choice decoder, SGP/PHD gameplay parser
choice_*.js, stats_catalog.js     choice/text/node/scene/global-stat catalogs
trophy_catalog.js, trophy_logic.js  36-trophy audit
player_profile.js                 MBTI-inspired playstyle card
endgame.js                        replay forks, route archive, catalog progress
pt_*.js                           official pt-BR game lines + UI/trophy copy
sw.js, manifest.webmanifest       PWA + offline cache
worker/index.js                   optional Cloudflare Worker for OG previews
tests/, .github/workflows/        Node suites + browser smoke CI
```

## FAQ

**Is it a Dispatch save editor?** No. It only reads the save and shows what's inside.

**Does it cover Episode 6?** Yes — all eight episodes, including Episode 6 choices.

**Does it show Dispatch achievements/trophies?** It audits all 36 official trophies locally and shows evidence, but marks events the save doesn't record as **Not in save**; it is not a Steam/PSN sync.

**Is it safe to upload my save?** Nothing is uploaded. Parsing happens locally in your browser; inspect the source or run it offline.

**Does it work in Portuguese?** Yes. Use the **🇧🇷 PT / 🇺🇸 EN** selector; `pt-BR` browsers start in Portuguese.

**Can I compare two runs?** Yes. **Compare** loads a second local save and shows changed stats and unique choices.

## Credits & license

- New code and fork: **MIT** — see [LICENSE](LICENSE).
- Original SDN Records Department by russiancatfood: **The Unlicense**.
- Choice text catalog from [`earlyboot/dispatch-playerstats`](https://github.com/earlyboot/dispatch-playerstats) (MIT, © 2025 ploxxy).
- Fonts: SIL Open Font License. Full notices in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Dispatch and its assets/dialogue belong to AdHoc Studio. This is an unofficial fan project; pt-BR dialogue lines come from the game's official localization files.
