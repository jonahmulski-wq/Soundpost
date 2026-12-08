# Soundpost

Record a short sound, add easy effects, and share it as an MP3 or as a video over a picture.

- Live app: https://jonahmulski-wq.github.io/Soundpost/ (built from the newest version label: V7, V8, ...)
- Test page: https://jonahmulski-wq.github.io/Soundpost/test/ (built from `main` on every push, about 1–2 minutes)

## How it is built

The source is in `src/`. [Vite](https://vite.dev) builds it into one small web app, and GitHub Actions (`.github/workflows/pages.yml`) publishes it to GitHub Pages. Exact package versions are pinned by `package-lock.json`.

```
npm ci          # install (once)
npm run dev     # local test server
npm run build   # build into dist/
```

## Where things are

| File | What it does |
|---|---|
| `src/index.html` | Page layout only |
| `src/styles.css` | Look of the page |
| `src/main.js` | Starts the app and wires the shared controls |
| `src/util.js` | Small shared helpers, test-page flag and test version (TVER) |
| `src/features.js` | Which features are free / paid, the plan (Free/Paid switch on the test page; live is always Paid for now), `canUse()`, recording limits |
| `src/plan.js` | Locks on paid choices, the upgrade box, the test page's Plan switch, numbered sound list |
| `src/catalog.js` | Every sound and picture with its tier, file and number (list order), and each picture's focus point |
| `src/record.js` | Recording, choosing a file, the "Replace existing recording?" box |
| `src/trim.js` | Waveform, trim handles, magnifier, beat lines, "hear the cut" |
| `src/effects.js` | All effects; `render()` makes the finished sound |
| `src/preview.js` | Preview player, Share and Download MP3 |
| `src/repeat/repeat.js` | Smarter Repeat (in time, breathing room, keep my trim) |
| `src/repeat/beat.js` | Beat finding for Repeat |
| `src/pictures.js` | Built-in photos (crop by focus point), picture picker, photo upload |
| `src/export/mp3.js` | MP3 (and WAV) files |
| `src/export/motion.js` | Video zoom and pan |
| `src/export/video.js` | Make, Share and Download Video |
| `src/export/mp4-writer.js` | Small MP4 file writer |
| `src/testlog.js` | Test log (test page only) |
| `public/lib/lame.min.js` | MP3 encoder (lamejs 1.2.1), shipped with the app |
| `public/sounds/` | Background sounds (add new ones here and in `src/catalog.js`) |
| `public/pictures/` | Built-in photos p1–p8 (about 1920 px; replace a file to swap a picture) |
| `tests/clips/` | Real recordings for the Repeat beat tests, with expected BPMs in its README (add new clips there) |
| `docs/test-log-script.gs` | Google Apps Script for the test log |
| `docs/known-issues.md` | Open and resolved bugs with diagnosis notes |

The fonts (Fraunces, Figtree) and the MP3 encoder are bundled, so the app works offline and contacts no outside server (the test page also sends test-log rows).

## Where to look in the code

- Video: `src/export/video.js` (`wcMake`, `recMake`, `$('vmake').onclick`), `motion.js` (`motionPlan`, `moveAt`, `glMover`), `mp4-writer.js`
- Repeat: `src/repeat/`
- Settings snapshot for the test log: `snapAudio()` in `src/testlog.js`
- Test version number: `TVER` in `src/util.js`

## Versions

Every push is kept by git. When a feature is added, the test version number (TVER in `src/util.js`) goes up and the commit message starts "Test V7.7: <what was added>"; test versions get no label. Releases get a whole number (V8, V9, ...), a label and a GitHub Release with notes.

History before the code split (V1–V7) stays in the Google Drive Version History and the HTML archive (frozen, no longer updated). The `V7` label holds the last one-file version.
