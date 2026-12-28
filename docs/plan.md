# Implementation Plan

**Last updated:** 2026-12-28  
**Status:** Phase 0 (docs & planning) complete — ready to scaffold MVP.

> Keep this plan updated as phases finish or priorities shift. Record any technical/platform discoveries in [`research.md`](./research.md).

---

## Phase 1: Public GitHub Repo & Minimal App Skeleton
- [ ] Confirm repository name and create/push public GitHub repo (e.g., `white-noise-pwa`).
- [ ] Set up clean static structure (zero bundler/framework):
  - `index.html`
  - `styles.css` (auto light/dark via `prefers-color-scheme`)
  - `audio.js` (Web Audio procedural engine with seamless crossfaded buffers + volume-normalized presets)
  - `app.js` (UI state, `localStorage` persistence, sleep timer with fade-out, Media Session lock-screen controls)
  - `sw.js` (minimal precache Service Worker with relative paths)
  - `manifest.webmanifest`
  - `icons/` (`192×192`, `512×512` any, `512×512` maskable, `180×180` apple-touch-icon)
- [ ] Keep total payload (excluding icons) `< 50 KB`.

## Phase 2: Audio Tuning & UX Polish
- [ ] Implement all 6 sounds: **Brown**, **Pink**, **White**, **Fan**, **Rain**, **Ocean**.
- [ ] Match perceived loudness across presets so switching never jumps in volume.
- [ ] Tune default **Tone / Warmth** slider position so sounds are soft and pleasant out of the box.
- [ ] Design simple **Play-forever default** + **custom sleep timer** (e.g., `Off` default, quick presets like `15m`, `30m`, `60m`, and simple custom minutes input/stepper) with gradual fade-out at completion.
- [ ] Wire `Media Session` metadata + play/pause handlers for Android lock screen.
- [ ] Add a brief, non-intrusive volume/masking tip grounded in `docs/research.md` (no clutter, no hype).

## Phase 3: GitHub Pages Deploy & Android Verification
- [ ] Add GitHub Pages workflow (`.github/workflows/pages.yml`) or enable Pages from `main`.
- [ ] Verify `manifest.webmanifest`, icons, and `sw.js` return `200` on the live `github.io` URL.
- [ ] Verify offline reload in DevTools → Application → Offline.
- [ ] Test on a real **Android Chrome** device (installed Home Screen PWA):
  - Screen-off / locked background playback stability
  - Lock-screen and headphone play/pause buttons
  - Light/dark auto theme switching
  - Sleep timer fade-out while screen is off
- [ ] Record test findings and any fixes in `docs/research.md`.
