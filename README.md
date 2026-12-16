# SDN Records Department — Dispatch Save File Viewer & Choices Tracker

[![License: MIT](https://img.shields.io/badge/license-MIT-2ea44f.svg)](LICENSE)
[![Tests](https://github.com/vander-x/sdn_records_department/actions/workflows/test.yml/badge.svg)](https://github.com/vander-x/sdn_records_department/actions/workflows/test.yml)
![Static site](https://img.shields.io/badge/static%20site-no%20backend-2ea44f.svg)
![Save stays local](https://img.shields.io/badge/save-stays%20local-2ea44f.svg)
![PWA](https://img.shields.io/badge/PWA-offline%20ready-2ea44f.svg)

**SDN Records Department** is a free, open-source, browser-based **Dispatch (AdHoc Studio) save file viewer, profile analyzer, trophy auditor, and dialogue choices tracker**. Drop your `SaveSlot0.sav` (or any Dispatch `SaveSlot` file) into the page and see your career milestones, relationships, verified ending gates, profile analysis, 36-trophy audit, and the dialogue choices you made across **all 8 episodes — including Episode 6**.

Built for players who want to understand their run, plan a replay, compare saves, or see how their relationship flags are shaping up. No install, no account, no backend, no telemetry, and **your save never leaves your browser**.

> **Fan-made project.** Not affiliated with or endorsed by AdHoc Studio. This is a read-only viewer — it does not edit `.sav` files or unlock Steam/PSN achievements.

## Screenshots

![SDN Records Department — Personnel File overview](assets/img/screenshots/overview.webp)

| Profile Analysis | Interpersonal |
|---|---|
| ![Profile Analysis tab](assets/img/screenshots/profile-analysis.webp) | ![Interpersonal tab](assets/img/screenshots/interpersonal.webp) |

| Dialogue Choices | Trophy Case |
|---|---|
| ![Dialogue Choices with scene stills and context](assets/img/screenshots/dialogue-choices.webp) | ![Trophy Case audit](assets/img/screenshots/trophy-case.webp) |

## Quick Start

### Use it online (no download)

Open **[https://vander-x.github.io/sdn_records_department/](https://vander-x.github.io/sdn_records_department/)** in a modern browser. That is the GitHub Pages deployment of this repository (`main` branch, repository root).

### Or run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

### Load your save

1. Locate your Dispatch save folder:

   | Platform | Save file path |
   |---|---|
   | Windows | `C:\Users\<YourName>\AppData\Local\Dispatch\Saved\SaveGames\SaveSlot0.sav` |
   | Windows (shortcut) | `%LOCALAPPDATA%\Dispatch\Saved\SaveGames\` |
   | Steam / Linux / Proton / Steam Deck | `<SteamLibrary>/steamapps/compatdata/2592160/pfx/drive_c/users/steamuser/AppData/Local/Dispatch/Saved/SaveGames/SaveSlot0.sav` |

2. Drop **`SaveSlot0.sav`** (or `SaveSlot1.sav`–`SaveSlot3.sav`) onto the floppy drive, or click it to choose the file.
3. Browse the tabs: **Career Milestones**, **Interpersonal**, **Profile Analysis**, **Trophy Case**, **Dialogue Choices**, and **Official Use Only**.
4. Optional: use **Link** for a shareable permalink, **Export** for JSON, **MD** for a Markdown dossier, **Print** for a print/PDF view, or **Compare** with another local save file.

Dispatch has four save slots: `SaveSlot0.sav` through `SaveSlot3.sav`. Files ending in `_BACKUP.sav` are backups; load the main slot file for your current progress.

## What This Tool Does

### Personnel File / Interactive Dossier

- Deterministic **SDN dossier ID** derived from the save, clickable **CONFIDENTIAL** stamp variants, case flags, and summary chips
- Clickable **3D ID card** flip with alias, ending, and clearance readout
- Verified **Mentor Score**, **Hero / Antihero** counters, and **Sweet Exit** progress bars
- Termination and new-hire readouts (Coupé vs Sonar, Waterboy vs Phenomaman)
- **Interoffice Relationships** card with dynamic hearts and route-aware HR commentary
- Interactive **SDN header**: rotating **SDN Wire** headlines (click for next), click-to-cycle job title, and an **HR memo** hotline with save-aware jokes

### Profile Analysis — 10 Cards

1. **Robert Ending** — uses the game's verified 20-point gates: Hero ≥ 20 = True Hero, Antihero ≥ 20 = Antihero, both below 20 = Everyman. Clearly shows exact gaps and Hero share, plus edited/ambiguous save handling.
2. **Route Gates** — Mentor Score vs the verified **40** threshold, Sweet Exit vs the verified **5** threshold, and resolved Visi outcome including override flags.
3. **Romance Route Flags** — `Chose Invisigal`, `Kissed Blazer`, `Backed Out`, and `Leaned In` evidence with a shortcut to Interpersonal.
4. **Impulse Under Pressure** — five tracked hot-headed vs cool-headed calls.
5. **Team Trust** — five tracked trust signals.
6. **SDN HR Verdict** — save-aware roast with **Re-roll** and **Copy dossier** actions.
7. **Player Persona (MBTI-inspired, fan-made)** — a clearly labeled playstyle readout, not a psychological test. Four evidence-backed axes: **Squad vs Solo** (team trust), **Crowd vs Contrarian** (node-normalized global pick rate), **Pragmatic vs Compassionate** (Hero/Antihero + Shroud outcome), and **Measured vs Impulsive** (impulse checks). Includes a decorative 4-letter code/archetype, sample sizes, confidence tags (`clearer` / `thin margin` / `no data`), and `?` for missing data.
8. **Rarest Picks & HR Roasts** — your five rarest picks by global pick rate, with dry HR commentary.
9. **What-if Simulator** — adjust Hero/Antihero (0–40), Mentor (0–60), Sweet Exit (0–15), and route flags to test the game's gates without editing your save.
10. **Narrative Choices Chart** — dialogue choice count by episode.

### Trophy Case — All 36 Official Trophies

Audits every official Dispatch achievement/trophy against data actually stored in the save, with filters **All / Earned / Locked / Not in save** and an evidence reason on every card.

- Reads the richer **`SGP_`** gameplay record (career rank, shift stats, hacking level names, tutorials) and **`PHD_`** per-hero records (rank, stats, abilities, synergies) in addition to story flags and choices.
- Derives examples such as **Career Development** (career rank 4/4), **From Zero To Hero** (hero rank 10), **Work Spouse** (synergy level 3), **Min Max** (stat 10), **Power Trip**, **Getting to Know Yous**, **Fool's Luck**, and the exclusive story/choice trophies.
- **Honest limits:** timed hacking events, per-call odds, graph coverage, healing counts, live community-choice percentages (donut/store), and Steam/PSN sync are not stored in the save. Those remain **Not in save** instead of being guessed.
- On the reference save used during testing the audit reported **14 earned · 11 locked · 11 not in save**, with zero page errors.

### Dialogue Choices

- Node-aware transcription for every picked `CHOICE_...` option across Episodes 1–8, including Episode 6
- **Speaker + preceding line** when the transcript is available; missing lines are clearly marked with varied fallback text instead of invented dialogue
- Handles duplicate option IDs across nodes by resolving the save's `CHOICE_` GUID key against the extracted node map
- Responsive scene stills (**640px / 320px WebP**), specific choice images where available, and a keyboard-accessible **lightbox** with focus return
- Search across choice/speaker/context, episode chips, speaker filter, **Save order / Episode / Rarest first** sort, and toggles for context, only-with-line, only-specific-stills, and QTE placeholders
- **Choice Planner** toggle — browse every catalog option (488 node options / 426 unique IDs) grouped by episode, with **PICKED / UNTESTED** badges for the current save, search, speaker filter, and rarity percentages
- **Spoiler Guard** — hide choices and context after a chosen episode (EP 1–8) in both Dialogue Choices and the Planner; the toolbar and transcript summary show when it is active
- Static snapshot of global pick percentages with graceful fallback when an option has no stats
- QTE/placeholder entries (`SUCCESS`, `Untitled Sequence`, etc.) hidden by default; unknown future option IDs still render safely
- Verified coverage on the reference save: **107/123** narrative choices have a preceding line; the remaining 16 use clearly labeled fallback context

### Career Milestones & Interpersonal

- **Career Milestones:** summary pills, episode filter chips, collapsible episode folders with per-episode quips, clickable evidence photos, and a pill linking romantic milestones to Interpersonal
- **Interpersonal:** active romance route banner with portraits and a route-aware HR quip, hearts (💖 active, 💖💖 Under HR Review, ♡ None), Mandy/Visi route diagnostics, Sweet Exit / Leaned In flags, and clickable romantic milestone exhibits

### Official Use Only

- Searchable table of raw `BV_` and `NV_` save variables
- Filter chips: **All / Flags / Numbers / Non-zero**
- Sortable **Name / Value** columns
- Click or press Enter on a row to copy the stat to the clipboard

### Share, Compare, Export

- **Permalink (`Link`)** — compact URL-safe encoding of tracked stats plus node-aware choice IDs. Old stat-only links are still accepted. It does not embed the `.sav` file or raw gameplay (`SGP_`/`PHD_`) records.
- **Compare** — load a second local save and see changed stats plus choices unique to each run.
- **Export JSON** — download the complete parsed profile/query data (stats + decoded choices) as JSON.
- **MD** — download a Markdown dossier summary.
- **PNG** — export a 1200×630 shareable profile card (ending, core counters, HR verdict, derived-trophy count) drawn locally on canvas; no save file included.
- **Print** — dedicated print CSS for a clean PDF-friendly view.
- **Flags language selector (🇧🇷 PT / 🇺🇸 EN)** — a prominent segmented control in the header switches the whole app to Portuguese: app chrome, dynamic analysis cards, HR verdicts, trophy copy, Player Persona, planner labels, ticker/toasts, and in-game dialogue choices/contexts translated from Dispatch's official `pt-BR` PO localization files. It auto-detects `pt-BR` browsers on first visit and remembers the choice; switching back restores the original English DOM without reloading.
- **PWA / offline** — manifest + service worker with network-first cache fallback.

## Why Trust It?

- **Parser built against real saves and game data** — Unreal Engine 4.27 GVAS parsing, `SceneSnapshots`, `GlobalDataSection`, `CHOICE_` GUID records, and `SGP_`/`PHD_` gameplay records are decoded directly in JavaScript. No OCR, no cloud API, no guessed values.
- **Game rules verified from assets/localization, not copied from guides** — key thresholds were checked in extracted game data:

  | Rule | Verified behavior |
  |---|---|
  | Hero ending threshold | `ChoiceStat_108_RobertPersonality`: Hero ≥ **20** |
  | Antihero ending threshold | `ChoiceStat_108_RobertPersonality`: Antihero ≥ **20** |
  | Everyman | Both Hero and Antihero < 20 |
  | Visi Good outcome | `NV_RobertMentorCounter >= 40`, plus `BV_Visi_Good_Override` / `BV_Visi_Bad_Override` resolution |
  | Sweet Exit gate | `NV_SweetExitCounter >= 5` |
  | Blazer romance | `BV_104 Kissed Blazer` and related date/back-out flags |
  | Invisigal romance | `BV_Leaned In` combined with resolved Visi Good outcome |
  | Robert ending logic | True Hero / Antihero / Everyman with tie and edited-save handling |

- **Catalog data is traceable** — 426 unique option IDs, 189 choice nodes, 186 save-key GUIDs, 188 scene still files (640px + 320px variants), and a 402-option global pick-rate snapshot (captured 2026-12-16 from `dispatch.ploxxy.dev`). Sources are credited in `THIRD_PARTY_NOTICES.md`.
- **Tests in the repo** — `npm test` runs catalog/parser/personality/permalink/trophy suites; the workflow in `.github/workflows/test.yml` runs them on pushes and pull requests.
- **Synthetic edge-case coverage** — tests cover duplicate option IDs resolved by node, unknown future option IDs, legacy and node-aware permalinks, exclusive trophy branches, minimal/empty gameplay records, and personality thresholds/tie cases.
- **Readable source, no build step** — vanilla HTML/CSS/ES modules. No bundler, no minified blob, no runtime dependencies.
- **Honest limitations** — see [Known Limitations](#known-limitations). Unverifiable data is shown as unverifiable rather than invented.

## Privacy

- **Local-only parsing.** The `.sav` file is read in your browser with the File API (`file.arrayBuffer()`) and `DataView`/`TextDecoder`. There is no backend receiving the file.
- **No analytics or third-party scripts.** The app does not load Google Analytics, external fonts, or remote scripts. Fonts and images are served from this repository.
- **No external requests required at runtime.** The app works offline after the first load (service worker cache); only badges and repository links in this README are external images/links when viewed on GitHub. `robots.txt` and `sitemap.xml` provide crawl metadata for the GitHub Pages site.
- **Permalinks contain profile data.** A `Link` URL encodes tracked numeric/boolean stats plus compact choice IDs (node-aware). It does not contain your raw `.sav`, but it *is* shareable profile data — treat it like a screenshot of your choices.
- **Exports stay on your device.** JSON, Markdown, and Print outputs are generated locally.

## Testing

```bash
npm test
npm run test:browser
```

Expected output:

```text
ok: 426 options, 189 node scenes, 402 global stats, personality + extraction cases passed
ok: 36 trophies, base 15/9/12 earned/locked/unknown
ok: player profile cases passed (ESTP / ENFJ / unknown-safe)
ok: pt-BR passed (500 game lines, 284 UI strings, 122 trophy strings)
ok: browser smoke passed (persona ESFJ, 4 choices, 450 planner options, PNG ... bytes)
```

The suites cover:

- `CHOICE_` key and option decoding, including node-key disambiguation and unknown future IDs
- Catalog/node/scene image consistency and global stats snapshot
- Node-aware + legacy permalink round-tripping
- Personality threshold logic (Hero/Antihero/Everyman/ties/unknown)
- Trophy derivation (36 unique trophies, exclusive branches, community-choice handling, empty/minimal gameplay records)
- Player Persona derivation (node-normalized pick rate, ESTP/ENFJ fixtures, unknown-safe `????` fallback, confidence/sample metadata)
- pt-BR coverage: every catalog option text and node context maps to official game localization, plus UI/trophy dictionary validation and placeholder completeness
- Malformed/missing `SGP_`/`PHD_` records fail safely to empty defaults
- Browser smoke test (`tests/browser_smoke.mjs`, runs in CI with Chrome): loads a synthetic permalink, verifies Player Persona, Dialogue Choices, Choice Planner, Spoiler Guard, PNG export and the PT-BR toggle with zero uncaught exceptions

The reference save was also verified in headless Chrome: all tabs render, 123 narrative choices load, the Trophy Case shows 36 cards with 14/11/11 states, filters work, the six desktop tabs stay on one row, and there are zero uncaught page exceptions.

## Browser Support & Accessibility

- Modern Chromium, Firefox, and Safari with ES modules, File API, and `BigInt` support
- Responsive layout for desktop and mobile
- ARIA tablist/tab/tabpanel roles with Left/Right arrow navigation
- Keyboard-focusable upload/drop zone, lightbox with focus return, labelled form controls
- `prefers-reduced-motion` respected for smooth scrolling

## Known Limitations

- **Read-only:** cannot edit, repair, or create saves.
- **PC save format:** targets standard Unreal Engine 4.27 GVAS `.sav` files from the PC release. Modded, re-encrypted, future-patch, or platform-specific saves may not parse.
- **Fan-made, unofficial:** not affiliated with AdHoc Studio; Dispatch names, assets, and dialogue belong to AdHoc Studio.
- **Trophy Case is a save audit, not Steam/PSN sync:** achievements unlocked in another playthrough are not visible in this save. Some events are not recorded in the save and stay **Not in save**: hacking timers, per-call success odds, graph coverage, healing counts, live community-choice percentages, and single-hero perfect dispatch context.
- **Tactician ending:** not reproduced because it depends on aggregate QTE/hacking performance data that isn't stored in the save.
- **Three placeholder nodes:** `EP08 SQ0075-0020a/b/c` share an unmapped key; they are QTE placeholders hidden by default, and if enabled may fall back to a neighboring variant's context.
- **Transcript coverage:** on the reference save, 16 of 123 cards have no stored preceding line and use clearly labeled fallback context (not invented dialogue).
- **Global pick rates are a static snapshot:** offline percentages can drift over time, especially the dynamic "least popular" donut/store trophies.
- **Permalink scope:** includes tracked stats and node-aware choice IDs, not raw `SGP_`/`PHD_` gameplay records; gameplay trophies therefore show as **Not in save** when opened from a permalink.
- **Player Persona accuracy:** the MBTI-inspired persona is fan-made gameplay entertainment, not a validated psychometric instrument. Each axis names the actual save signal it uses and shows sample size/confidence; the 4-letter code is decorative shorthand.
- **Language coverage:** **PT-BR** covers the interface, analysis cards, HR verdicts, trophy copy, Player Persona, planner, and the game's option/context dialogue via the official PO localization files; raw internal stat keys and some speaker names remain as stored in the save.
- **No cloud sync/account system** and no Steam/PSN integration.

## Project Layout

```text
index.html                     App shell, upload UI, lightbox, accessible tabs
app.js                         Save loading, rendering, profile analysis, trophies, export/permalink
styles.css                     Comic-HUD personnel-file theme, responsive styles, print CSS
stats_catalog.js               Career/relationship milestone definitions
choice_catalog.js              Option GUID → dialogue text catalog (426 options)
choice_nodes.js                Node metadata, options, speaker, preceding-line context
choice_node_keys.js            Save key GUID → node mapping (186 entries)
choice_scene_images.js         Specific choice image paths
choice_node_scenes.js          Node scene stills (640px/320px WebP)
choice_global_stats.js         Static global pick-rate snapshot (402 options)
trophy_catalog.js              36 official trophy names/requirements/categories
trophy_logic.js                Save → Earned/Locked/Not-in-save trophy derivation
player_profile.js              Fan-made MBTI-inspired playstyle axes + archetypes
pt_game_texts.js               Official pt-BR option/context translations (500 lines)
pt_ui_texts.js                 pt-BR UI copy, archetypes, trophies + dynamic patterns
pt_trophy_texts.js             pt-BR official trophy titles/requirements/evidence
robots.txt, sitemap.xml        Crawl/index metadata for GitHub Pages
gvas_parser/sav_reader.js      Unreal GVAS .sav reader
gvas_parser/sav_properties.js  GVAS property parsers (including map key types)
gvas_parser/choice_decoder.js  CHOICE_ decoding + node-aware choice permalinks
gvas_parser/gameplay.js        SGP_ shift/career + PHD_ hero progression parser
gvas_parser/permalink_map.js   Stat label ↔ permalink ID map
gvas_parser/personality.js     Verified 20-point ending thresholds and tie rules
assets/img/                    UI images, choice/scene stills, README screenshots
assets/fonts/                  Self-hosted OFL fonts
manifest.webmanifest, sw.js    PWA manifest and offline cache
worker/index.js                Optional Cloudflare Worker for OG/permalink previews
tests/                         Node suites + Chrome browser smoke test
.github/workflows/test.yml     CI: runs npm test on push/PR
THIRD_PARTY_NOTICES.md         Upstream and third-party license notices
LICENSE                        MIT License
```

## Development

No build step is needed. Edit files and reload, or run a local static server:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Run the tests before opening a PR:

```bash
npm test
```

The only optional external piece is `worker/index.js`, a standalone Cloudflare Worker for dynamic Open Graph/permalink previews. The static site works without it.

## FAQ

### What is SDN Records Department?

It is a fan-made Dispatch save file viewer, profile analyzer, trophy auditor, and choice tracker that runs entirely in the browser. It reads your local Dispatch `.sav` and displays milestones, verified ending stats, relationships, dialogue context, and save-derived trophy states without uploading it.

### Is it safe to use? Does it upload my save file?

Yes. The save is read locally with the browser's File API and parsed in JavaScript using `DataView`/`TextDecoder`. There is no backend that receives the save, no analytics script, and no external runtime dependency. You can inspect the source in this repository.

### Does it work with Dispatch on Windows and Steam Deck / Linux?

Yes. Any standard Dispatch PC save folder works. On Linux or Steam Deck with Proton, use the `compatdata/2592160` prefix path shown above.

### Does it show Episode 6 choices?

Yes. The **Dialogue Choices** tab decodes `CHOICE_...` records and lists picked options for Episodes 1–8, including Episode 6.

### How accurate is the profile analysis and Trophy Case?

The profile thresholds were verified against game assets/localization and covered by tests. The Trophy Case only reports an achievement as earned or locked when the save contains evidence; otherwise it says **Not in save**. It does not connect to Steam or PSN.

### Can it edit or modify my save?

No. This is a read-only viewer and analyzer. It never writes back to `.sav` files.

### Does the permalink upload my save?

No. The Link button encodes tracked numeric/boolean stats plus compact choice IDs into the URL. It does not include the `.sav` file, though it does contain shareable profile choices/stats. Export and MD generate local files instead.

### Which game version does it support?

It targets standard Unreal Engine 4.27 GVAS save files from the PC release of Dispatch. Very old, modded, or platform-specific save formats may not parse the same way.

### Does it have a Portuguese interface or MBTI/personality section?

Yes. Use the header **🇧🇷 PT / 🇺🇸 EN** flag selector to switch the interface, dynamic analysis copy, trophy reasons, Player Persona, planner, ticker/toasts, and the in-game choices/contexts to Portuguese using the game's official pt-BR localization. `pt-BR` browsers start in Portuguese automatically. Profile Analysis includes a **Player Persona (MBTI-inspired, fan-made)** card with evidence-backed playstyle axes, sample counts, confidence tags, and a plain disclaimer that it is not a clinical assessment.

### Is it affiliated with AdHoc Studio?

No. This is an unofficial fan project with no connection to or endorsement by AdHoc Studio.

## Credits & License

- **This fork and its new code:** [MIT License](LICENSE) © 2026 vander-x
- **Original SDN Records Department by russiancatfood:** originally published under **The Unlicense**
- **Choice text catalog (`choice_catalog.js`):** derived from [`earlyboot/dispatch-playerstats`](https://github.com/earlyboot/dispatch-playerstats), **MIT License**, Copyright (c) 2025 ploxxy — full notice in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)
- **Fonts:** Caveat, Orbitron, and Share Tech Mono under the SIL Open Font License (self-hosted in `assets/fonts/`)
- **Game data and assets:** Dispatch and all related characters, names, images, and dialogue are property of AdHoc Studio. The in-game pt-BR option/context translations were extracted from Dispatch's official Portuguese localization files and are used here for a fan-made localization. This project is an unofficial fan utility and claims no ownership over game content.
- **Trophy definitions:** names and requirements are from Dispatch's public Steam/PlayStation trophy list, included for fan reference and save auditing.
