# Rush Hour

A Rush Hour puzzle generator with a real BFS solver (Fogleman-style move counting),
a curated puzzle database across four difficulty tiers, drag-to-play and board-only
modes, and an animated solution playback.

## Run it locally

```
npm install
npm run dev
```

Opens at http://localhost:5173. Edit `src/App.jsx` — it's the whole app, one file.

## Project structure

- `src/App.jsx` — everything: puzzle database, BFS solver, `THEME` (all
  colors/fonts in one object), `PALETTE` (car colors), `CarArt` (the SVG car
  illustration), and the `RushHour` component itself.
- `src/main.jsx` — mounts `App.jsx` into the page. You shouldn't need to touch this.
- `index.html` — the single HTML shell Vite serves.

To restyle anything, edit the `THEME` object near the top of `App.jsx` — it's
isolated on purpose so visual tweaks don't require touching any game logic.

## Deploy the web version

Any static host works since there's no backend — the solver and puzzle
database are entirely client-side.

**Vercel** (recommended, zero config):
```
npx vercel
```
or connect the GitHub repo at vercel.com — it auto-detects Vite.

**Netlify**: connect the repo, build command `npm run build`, publish
directory `dist`.

**Cloudflare Pages**: same build command / output directory as Netlify.

## Get it on iOS

### Option A — Capacitor (fastest, reuses this exact code)

Wraps this web app in a native shell (WKWebView). Same code, ships to the App Store.

```
npm install @capacitor/core @capacitor/ios
npx cap init "Rush Hour" "com.yourname.rushhour"
npm run build
npx cap add ios
npx cap sync
npx cap open ios
```

That last command opens the project in Xcode. From there: set your signing
team, pick a device/simulator, and hit Run. To submit to the App Store,
use Xcode's Product → Archive flow.

Requires a Mac with Xcode installed. Drag/touch interactions already use
pointer events, which work fine inside a WKWebView.

### Option B — React Native / Expo (more native, more work)

The non-visual code — `solveWithPath`, `legalMoves`, `pickPuzzle`, the
`PUZZLE_DB`, `THEME` — is plain JS/TS and ports over unchanged. The board
and `CarArt` SVG need rebuilding with `react-native-svg` and RN's
View/Text/PanResponder instead of DOM `div`/`svg`/pointer events — that
part is a real rewrite, not a copy-paste. Worth it later for a fully
native feel; Capacitor is the faster way to get something in the App
Store first.

## What you'll need for the App Store either way

- Apple Developer Program membership ($99/year)
- A Mac with Xcode
- App icons, a launch screen, and App Store listing assets (screenshots,
  description). No privacy policy complexity here — the app stores
  nothing and talks to no backend.
