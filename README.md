# SDN Records Department — Dispatch Save File Viewer & Choices Tracker

**SDN Records Department** is a free, open-source, browser-based **Dispatch (AdHoc Studio) save file viewer, stats analyzer, and choices tracker**. Drop your `SaveSlot0.sav` (or any Dispatch `SaveSlot` file) into the page and instantly see your career milestones, relationships, Mentor Score, Hero/Antihero totals, and the dialogue choices you made across **all 8 episodes — including Episode 6**.

Built for players who want to check their run before the next episode, plan a replay, compare choices, or see how their relationship stats are shaping up. No install, no account, no backend, and **your save never leaves your browser**.

> Fan-made utility. Not affiliated with or endorsed by AdHoc Studio.

## Quick Start

1. Open the tool (`index.html` — or host this folder on any static host such as GitHub Pages, Netlify, or Cloudflare Pages).
2. Locate your Dispatch save folder:
   - **Windows:** `%LOCALAPPDATA%\Dispatch\Saved\SaveGames\`
   - **Steam / Linux / Proton:** `<SteamLibrary>/steamapps/compatdata/2592160/pfx/drive_c/users/steamuser/AppData/Local/Dispatch/Saved/SaveGames/`
3. Drop **`SaveSlot0.sav`** (or `SaveSlot1.sav`–`SaveSlot3.sav`) into the floppy drive.
4. Browse **Career Milestones**, **Interpersonal**, **Profile Analysis**, **Trophy Case**, and **Dialogue Choices** by episode.
5. Optional: press **Link** to copy a shareable permalink (stats + choice IDs), or **Export** to download a JSON profile report.

Run it locally with any static server:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Why Use This Dispatch Save Tool?

- **All 8 episodes covered** — career and relationship milestones plus a dedicated **Dialogue Choices** tab with your picked options grouped by episode, including the often-missing **Episode 6**.
- **Profile Analysis** — a fan-made readout derived from your save: Robert's ending using the game's 20-point Hero/Antihero gates (True Hero, Antihero, or Everyman), Mentor Score and Sweet Exit route gates with exact gaps, resolved Visi outcome, romance route flag evidence, **Impulse under pressure** and **Team trust** behavior meters, a rarest-picks card with HR roasts, a narrative-choice chart by episode, and a snarky **SDN HR Verdict** you can re-roll or copy as a dossier.
- **Trophy Case** — audits all 36 official Dispatch achievements against save fields (story choices, career rank, hero ranks/stats/synergies, shift records) and marks each one **Earned**, **Locked**, or **Not in save** with the evidence found; it is a local save audit, not a Steam/PSN sync.
- **Interactive dossier** — click any milestone screenshot to open a lightbox, filter dialogue choices with episode chips, copy the permalink with one click, export JSON, and enjoy a little Dispatch-style HR humor sprinkled through the interface.
- **Interactive SDN header** — a live **SDN Wire** ticker with rotating snarky headlines (click for the next one), click-to-cycle job title, and an **HR memo** hotline button with random HR commentary based on your save.
- **Career Milestones tab** — summary pills, episode filter chips, collapsible episode folders with per-episode quips, and clickable evidence photos.
- **Interpersonal tab** — active romance route banner with portraits and an HR quip, Mandy/Visi route diagnostics, Sweet Exit and Leaned In flags, plus clickable romantic milestone exhibits.
- **Official Use Only tab** — searchable raw stat table with type filter chips (All / Flags / Numbers / Non-zero), sortable Name/Value columns, type badges, and click-to-copy stat rows.
- **Context-rich dialogue choices** — every picked option is shown with the speaker and preceding line from the dialogue data when available, plus scene fallback for missing transcript lines; includes a transcript-coverage summary, context toggle, search across choice/speaker/context, episode chips, optional QTE placeholders, and unknown-ID fallback.
- **Reads real Dispatch saves** — parses Unreal Engine 4.27 GVAS `.sav` files directly, including `SceneSnapshots` and `GlobalDataSection`.
- **No upload, no server, no analytics script** — file parsing happens locally in your browser with JavaScript; there are no external font or analytics requests.
- **No installation** — it is a static front-end; no executable, no DLLs, no Unreal Editor required.
- **Useful numbers, not just raw flags** — Mentor Score, Hero / Antihero, Sweet Exit, terminations, new hires, and relationship status are calculated automatically.
- **Choice decoding** — `CHOICE_...` records are matched against the option catalog and shown as readable dialogue text. QTE placeholder entries (`SUCCESS`, `Untitled Sequence`, etc.) are skipped for a cleaner list.
- **Mobile-friendly and keyboard accessible** — responsive layout, focusable upload/drop zone, ARIA tabs with arrow-key navigation, and labelled controls.
- **Shareable links and dossier exports** — the Link button compresses tracked stats and node-aware choice IDs into a URL-safe permalink; Export downloads JSON, MD downloads a Markdown dossier, and Print produces a clean PDF-friendly view. None of them share your save file.
- **Save comparison** — Compare loads a second local SaveSlot file and shows changed stats plus choices unique to each run.
- **What-if simulator** — in Profile Analysis, adjust Hero/Antihero counters, Mentor Score, Sweet Exit, and route flags to test the verified game gates (Hero >= 20, Antihero >= 20, Mentor >= 40, Sweet Exit >= 5) without editing your save.
- **Richer dialogue cards** — node-accurate preceding lines, speaker labels, scene stills (responsive 640px/320px WebP), specific choice clips where available, and a static snapshot of global pick percentages with fallback when offline.
- **Rarest picks & HR roasts** — a Profile Analysis card ranks your five rarest dialogue choices by global pick rate and adds dry HR commentary; Dialogue Choices also has a Rarest first sort.
- **Installable / offline ready** — includes a web app manifest and service worker (network-first with cache fallback).
- **Free and open source** — released under the MIT License; original upstream code by russiancatfood was published under the Unlicense, and the choice text catalog derived from `earlyboot/dispatch-playerstats` is MIT (see `THIRD_PARTY_NOTICES.md`).

## What It Shows

### Personnel File / Profile

- Mentor Score
- Hero and Antihero scores
- Sweet Exit counter
- Terminations (e.g. Coupé vs Sonar, and whether Invisigal is gone)
- New hires (Waterboy vs Phenomaman)
- Relationship status (Blonde Blazer, Invisigal, both, or none)

### Career Milestones & Interpersonal

- Key career decisions from Episodes 1–8
- Relationship and romantic choices
- Resolved outcomes based on the save's boolean and numeric story variables

### Dialogue Choices

- Every picked `CHOICE_...` option found in the save, listed by episode (1–8)
- Readable option text instead of raw GUIDs
- Covers Episode 6, which is absent from the milestone-only catalog
- Duplicate QTE/placeholder strings are filtered out

### Profile Analysis

- Alignment card: Hero / Antihero totals, share, and a descriptive label
- Mentor Score progress toward the 40-point Hero Visi condition from the game assets
- Sweet Exit progress toward the 5-point Sweet Exit condition from the game assets
- Current relationship route derived from save flags
- Decision footprint chips and a written profile readout
- Dialogue-choice count chart by episode

### Trophy Case

- All 36 official Dispatch achievements with earned, locked, and not-in-save states
- Evidence for each confirmed state (story flags, career rank, hero progression, shift stats)
- Filters for earned, locked, and unverifiable trophies
- Clear marking of events the save cannot prove: timed hacking, community-choice percentages, single-call odds, and Steam/PSN sync

### Official Use Only

- Searchable table of raw `BV_` and `NV_` save variables
- Live filter box for inspecting exact flags and counters

## Where Is the Dispatch Save File Located?

| Platform | Save file path |
|---|---|
| Windows | `C:\Users\<YourName>\AppData\Local\Dispatch\Saved\SaveGames\SaveSlot0.sav` |
| Windows (shortcut) | `%LOCALAPPDATA%\Dispatch\Saved\SaveGames\` |
| Steam / Linux / Proton | `<SteamLibrary>/steamapps/compatdata/2592160/pfx/drive_c/users/steamuser/AppData/Local/Dispatch/Saved/SaveGames/SaveSlot0.sav` |

Dispatch has four save slots: `SaveSlot0.sav` through `SaveSlot3.sav`. Files ending in `_BACKUP.sav` are backups; load the main slot file for your current progress.

## FAQ

### What is SDN Records Department?

It is a fan-made Dispatch save file viewer and choice tracker that runs entirely in the browser. It reads your local Dispatch save and displays milestones, stats, relationship outcomes, and dialogue choices.

### Is it safe to use? Does it upload my save file?

Yes. The save is read locally with the browser's `FileReader` API and parsed in JavaScript. There is no backend that receives your save, and the repository is static front-end code. You can inspect the source in this repository.

### Does it work with Dispatch on Windows and Steam Deck / Linux?

Yes. Any standard Dispatch PC save folder works. On Linux or Steam Deck with Proton, open the game's `compatdata/2592160` prefix path and use the `SaveGames` folder shown above.

### Does it show my Episode 6 choices?

Yes. The **Dialogue Choices** tab decodes the `CHOICE_...` records stored in the save and lists picked options for Episodes 1–8, including Episode 6.

### Can it edit or modify my save?

No. This is a read-only viewer and analyzer. It does not write back to `.sav` files.

### Does the permalink upload my save?

No. The Link button encodes tracked numeric/boolean stats plus compact choice IDs into the URL. It does not include the save file, and the page has no backend or analytics script. Export downloads a local JSON report instead.

### Which game version does it support?

It targets standard Unreal Engine 4.27 GVAS save files from the PC release of Dispatch. Very old, modded, or platform-specific save formats may not parse the same way.

### Is it affiliated with AdHoc Studio?

No. This is an unofficial fan project with no connection to AdHoc Studio.

## Project Layout

```text
index.html                  App shell, upload UI, and accessible tabs
app.js                      Save loading, rendering, profile analysis, export/permalink
styles.css                  Retro personnel-file UI styles
gvas_parser/sav_reader.js   Unreal GVAS .sav reader
gvas_parser/sav_properties.js
gvas_parser/choice_decoder.js  CHOICE_ option decoding and compact choice permalinks
gvas_parser/permalink_map.js
choice_catalog.js           Option GUID → dialogue text catalog (MIT, see notices)
stats_catalog.js            Milestone and outcome definitions
manifest.webmanifest / sw.js  PWA manifest and offline cache
THIRD_PARTY_NOTICES.md      Upstream and third-party license notices
assets/img/                 UI images and milestone screenshots
```

## License & Attribution

- This fork and its new code: **MIT License** — see `LICENSE`.
- Original SDN Records Department by russiancatfood: originally published under **The Unlicense**.
- Choice text catalog (`choice_catalog.js`): derived from [`earlyboot/dispatch-playerstats`](https://github.com/earlyboot/dispatch-playerstats), **MIT License**, Copyright (c) 2025 ploxxy. Full notice in `THIRD_PARTY_NOTICES.md`.
- Dispatch and its assets, characters, names, and dialogue are property of AdHoc Studio. This project is an unofficial fan utility.
