# Third-Party Notices

This repository includes code and data from the projects below. The original
game content remains the property of its respective rights holders.

## Original SDN Records Department

- Repository: https://github.com/russiancatfood/sdn_records_department
- License: The Unlicense (public domain dedication, as published by the original author)
- Use here: Base GVAS parser, UI, milestone catalog, and assets, subsequently modified in this fork.

## earlyboot/dispatch-playerstats

- Repository: https://github.com/earlyboot/dispatch-playerstats
- Use here: Option GUID to dialogue text catalog (`choice_catalog.js`).
- Copyright (c) 2025 ploxxy

```text
MIT License

Copyright (c) 2025 ploxxy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Self-hosted fonts

Orbitron, Share Tech Mono, and Caveat are distributed under the SIL Open Font License 1.1 via Google Fonts and are self-hosted in `assets/fonts/` to avoid external requests.

## Game content

Dispatch and its names, characters, dialogue, images, and other assets are the
property of AdHoc Studio. This is an unofficial fan-made project and is not
affiliated with or endorsed by AdHoc Studio.

Choice context lines, speaker labels, and node scene stills were derived from
the installed game's localization files and story videos (WebM frames converted
to lightweight 640px/320px WebP). No save file or personal player data is
included in this repository.

## Global choice percentages

The static percentages in `choice_global_stats.js` are a snapshot captured on
2026-12-16 from the public dialogue stats pages at
https://dispatch.ploxxy.dev/dialogue/1 through `/dialogue/8` (data mapped from
game telemetry by earlyboot/dispatch-playerstats). They are refreshed only by
regenerating the snapshot and may drift over time.
