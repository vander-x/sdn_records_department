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
4. Browse your **Career Milestones**, **Interpersonal** stats, and **Dialogue Choices** by episode.
5. Optional: press **Link** to copy a shareable permalink of your tracked stats.

Run it locally with any static server:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Why Use This Dispatch Save Tool?

- **All 8 episodes covered** — career and relationship milestones plus a dedicated **Dialogue Choices** tab with your picked options grouped by episode, including the often-missing **Episode 6**.
- **Reads real Dispatch saves** — parses Unreal Engine 4.27 GVAS `.sav` files directly, including `SceneSnapshots` and `GlobalDataSection`.
- **No upload, no server, no telemetry on your save** — file parsing happens locally in your browser with JavaScript.
- **No installation** — it is a static front-end; no executable, no DLLs, no Unreal Editor required.
- **Useful numbers, not just raw flags** — Mentor Score, Hero / Antihero, Sweet Exit, terminations, new hires, and relationship status are calculated automatically.
- **Choice decoding** — `CHOICE_...` records are matched against the option catalog and shown as readable dialogue text. QTE placeholder entries (`SUCCESS`, `Untitled Sequence`, etc.) are skipped for a cleaner list.
- **Mobile-friendly** — responsive layout works on desktop and phones.
- **Shareable stat links** — the Link button compresses your tracked stats into a URL-safe permalink. It does **not** include your save file or dialogue choice list.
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

No. The Link button encodes only the tracked numeric/boolean stats into a URL. It does not include the save file or the dialogue choice list.

### Which game version does it support?

It targets standard Unreal Engine 4.27 GVAS save files from the PC release of Dispatch. Very old, modded, or platform-specific save formats may not parse the same way.

### Is it affiliated with AdHoc Studio?

No. This is an unofficial fan project with no connection to AdHoc Studio.

## Project Layout

```text
index.html                  Single-page front-end UI
gvas_parser/sav_reader.js   Unreal GVAS .sav reader
gvas_parser/sav_properties.js
gvas_parser/choice_decoder.js  CHOICE_ option decoding
gvas_parser/permalink_map.js
choice_catalog.js           Option GUID → dialogue text catalog (MIT, see notices)
stats_catalog.js            Milestone and outcome definitions
THIRD_PARTY_NOTICES.md      Upstream and third-party license notices
assets/img/                 UI images and milestone screenshots
```

## License & Attribution

- This fork and its new code: **MIT License** — see `LICENSE`.
- Original SDN Records Department by russiancatfood: originally published under **The Unlicense**.
- Choice text catalog (`choice_catalog.js`): derived from [`earlyboot/dispatch-playerstats`](https://github.com/earlyboot/dispatch-playerstats), **MIT License**, Copyright (c) 2025 ploxxy. Full notice in `THIRD_PARTY_NOTICES.md`.
- Dispatch and its assets, characters, names, and dialogue are property of AdHoc Studio. This project is an unofficial fan utility.
