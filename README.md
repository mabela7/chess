# Chess vs Stockfish

Local-first chess app: play Stockfish 19 offline, review games, train on your own mistakes.
Works as a website (installable PWA) and as an Android app with Stockfish bundled inside.

## The one rule
**You only ever edit `index.html`.** Play, Games and Puzzles screens, the saving code and the router all live in it.
Everything else is set-once plumbing.

## File structure

```
chess-app/
├─ index.html                 ← THE file you edit (3 screens + saving + router)
├─ engine/                    ← vendor files, never edited
│   ├─ chess.js               ← from your old project
│   ├─ stockfish-19-single.js ← from your old project
│   └─ stockfish-19-single.wasm  (~94 MB, must sit next to the .js)
├─ sw.js                      ← offline cache for the website (set once)
├─ manifest.webmanifest       ← "install to home screen" info (set once)
├─ icon-192.png, icon-512.png ← app icons (replace with your own if you like)
├─ capacitor.config.json      ← Android wrapper settings (change appId/appName once)
├─ package.json               ← Android build dependencies (set once)
├─ .gitignore
└─ .github/workflows/
    ├─ pages.yml              ← auto-publishes the website on every push
    └─ android.yml            ← builds the Android APK on demand
```

## Setup (once)

1. Create a GitHub repo and put all these files in it (keep the folder layout).
2. Copy `chess.js`, `stockfish-19-single.js` and `stockfish-19-single.wasm` from your old `engine/` folder into `engine/`.
   The wasm is ~94 MB: under GitHub's 100 MB limit, so plain git works. **Don't use Git LFS** (its free bandwidth runs out fast because every build downloads the file). Commit the engine once and avoid changing it.
3. Repo **Settings → Pages → Source: GitHub Actions**. Push to `main` and your site goes live at `https://<you>.github.io/<repo>/`. Open it on your phone and use "Add to Home screen".
4. Android app: **Actions tab → Build Android app → Run workflow**. When it finishes, download `chess-apk` from the run's Artifacts, unzip, and install `app-debug.apk` on your phone (allow installs from unknown sources).
   Before the first build, change `appId` in `capacitor.config.json` to something of yours, e.g. `com.yourname.chess`.

## Run it on your computer
Needs a local server (browsers block workers/modules from `file://`):
```
python3 -m http.server 8000
```
then open http://localhost:8000

## Your data
Everything is saved on the device (IndexedDB). No server. Settings → **Export games** makes a backup file, **Import backup** restores one.
Your old `games.json` imports directly. Back up before clearing browser data or uninstalling the app.

## Editing flow
Change `index.html`, commit, push → the website updates itself. (Website caches are network-first, so edits show on next open.)
If you ever replace a file inside `engine/`, bump `V` in `sw.js` (`chess-v1` → `chess-v2`).

## Multiplayer later
- Saving goes through one object, `Store`, near the top of `index.html`. That's the seam for cloud sync.
- The engine plays when `think()` runs in the Play screen. Online play would replace that call with "wait for the opponent's move".
- A server would live in a new `server/` folder and the app stays as is.

## Licence heads-up
Stockfish and Stockfish.js are GPL-3.0. Shipping them inside an app/website generally means your app should be GPL-3.0 with its source public (a public repo with a `LICENSE` file does that). Worth checking before any app-store release.
