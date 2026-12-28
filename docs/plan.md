# Implementation Plan

**Last updated:** 2026-12-28  
**Status:** Phases 1 & 2 complete; deployed to GitHub Pages. Real Android device check pending.

> Keep this plan updated as phases finish or priorities shift. Record any technical/platform discoveries in [`research.md`](./research.md).

---

## Phase 1: Public GitHub Repo & Minimal App Skeleton
- [x] Confirm repository name and create/push public GitHub repo (`white-noise-pwa`).
- [x] Set up clean static structure (zero bundler/framework):
  - `index.html`
  - `styles.css` (auto light/dark via `color-scheme` + `light-dark()` with `prefers-color-scheme` fallback)
  - `audio.js` (Web Audio procedural engine with 3 reused stereo seamless crossfaded base buffers + 6 gain-matched presets)
  - `app.js` (UI state, `wn_state_v1` `localStorage` persistence, sleep timer with hardware-clock fade-out, Media Session lock-screen controls, `beforeinstallprompt`)
  - `sw.js` (minimal precache Service Worker with relative paths)
  - `manifest.webmanifest`
  - `icons/` (`192×192`, `512×512` any, `512×512` maskable, `180×180` apple-touch-icon)
- [x] Keep total payload (excluding icons) under 50 KiB (`49.3 KiB` raw / `12.0 KiB` gzipped).

## Phase 2: Audio Tuning & UX Polish
- [x] Implement all 6 presets (**Brown**, **Pink**, **White**, **Fan**, **Rain**, **Ocean**) hand-tuned for sleep and airplane cabin masking (Tone slider removed per user feedback).
- [x] Normalize perceived loudness across presets (`0` clips, `0` NaNs) with Volume defaulting to `100%`.
- [x] Implement **Play-forever default** (`Off`) + quick chips (`15m`, `30m`, `60m`) + inline **Custom** stepper (`1–720 min`) with gradual fade-out.
- [x] Replace single `<audio loop>` with **two alternating `<audio>` elements** crossfading a `13.5s` WAV Blob (`10.5s` cycle + `3.0s` tail, `1.4s` equal-power fade before EOF) to eliminate loop seek snaps.
- [x] Add a single-line low-volume masking tip grounded in `docs/research.md`.
- [x] Verify UI, controls, custom timer countdown, zero horizontal overflow, and asset HTTP `200`s at `390×844` mobile viewport.

## Phase 3: GitHub Pages Deploy & Android Verification
- [x] Add GitHub Pages workflow (`.github/workflows/pages.yml`) publishing only static app files (`_site/`).
- [x] Enable GitHub Pages (`build_type: workflow`, HTTPS enforced) and verify live URL (`https://mikx007.github.io/white-noise-pwa/`) returns `200` for `/`, `manifest.webmanifest`, `sw.js`, `styles.css`, `audio.js`, `app.js`, and icons.
- [x] Verify Android lock-screen Play/Pause button works on real device (`quiet-v4`).
- [ ] Verify `quiet-v5` on Android Chrome:
  - Loop snap eliminated across multiple `10.5s` handoffs (screen on and locked)
  - Lock-screen Play/Pause stays visible continuously across handoffs
  - Offline reload in airplane mode
  - Sleep timer fade-out while the screen is off
  - Listening test on phone speakers, earbuds, and flights
- [ ] Optional maintenance: bump GitHub Actions (`checkout`, `configure-pages`, `upload-pages-artifact`, `deploy-pages`) when newer Node 24 releases are desired.
- [ ] Record test findings and any fixes in `docs/research.md`.
