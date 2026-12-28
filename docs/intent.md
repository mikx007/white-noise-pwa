# White Noise PWA — High-Level Intent Document

**Status:** Agreed baseline (ready for repo creation / MVP build)  
**Last updated:** 2026-12-28  
**Primary target device:** Android (Chrome, installed PWA)  
**Hosting:** Public GitHub repository deployed via **GitHub Pages**

---

## 1. Goal & Principles

Build a tiny, offline-first, installable Progressive Web App for playing soothing background noise with zero bloat, zero backend, and effortless one-handed use.

- **Tiny footprint (data & memory):** Target **< 50 KB total app payload** (excluding icons) by generating all audio procedurally via the Web Audio API—no MP3/OGG downloads, no heavy JS frameworks, no external fonts or analytics.
- **Minimal, calm UX:** Open, tap once, lock the phone.
- **Offline-first & private:** Works completely offline after the first load via a minimal Service Worker. Zero accounts, tracking, or network calls.
- **Battery-friendly:** Precompute short seamless looping `AudioBuffer`s per sound (with gentle slow modulation only for presets like Ocean) instead of running heavy per-sample JS math continuously.
- **Honest framing:** Present sounds for what the evidence actually supports—masking distracting noises and subjective comfort—without medical or sleep-cure claims (see [`research.md`](./research.md)).

---

## 2. Agreed Feature Scope (MVP)

### Sound Options (all procedurally synthesized, 0 KB audio files)
Presets are hand-tuned for both **sleep comfort** and **airplane cabin masking** (no separate Tone slider needed):
1. **Brown** — Deep warm rumble (`hp 36 Hz`, `lp 1200 Hz`). Rated most soothing / lowest unease; masks low cabin drone.
2. **Pink** — Balanced warmth (`hp 42 Hz`, `lp 2800 Hz`). Natural-sounding masking bed for sleep and speech softening.
3. **White** — Soft-rolled full masking (`hp 60 Hz`, `lp 4200 Hz`). Masks voices and sudden spikes without piercing high-frequency hiss.
4. **Fan** — Warm low-pass-filtered pink/brown noise (`lp 860 Hz`, mild `165 Hz` warmth) with subtle slow air drift and brown cabin/motor bed.
5. **Rain** — Soft filtered pink noise (`lp 3000 Hz`) with gentle modulated mist and warm roof rumble (no clicky digital droplets).
6. **Ocean** — Slow, smooth `10.5s` phase-locked swell on warm pink noise over a steady deep brown surf floor (never drops to silence).

### Controls & UX
- **Single large Play / Pause button** (`8.5rem`) with smooth fade-in and fade-out ramps (no redundant sound text underneath—active sound tile shows selection).
- **Sound picker** — Simple, calm `3 × 2` grid for the 6 tuned presets.
- **Sleep timer:**
  - **Plays forever by default** (`Off`).
  - Simple custom timer design (quick chips `Off`, `15m`, `30m`, `60m`, plus inline `Custom` stepper `1–720 min`) with a **gradual fade-out** before stopping; countdown text only appears when a timer is set.
- **Volume slider** — Quiet, unboxed secondary row at the bottom, **defaults to `100%`** so Android hardware volume buttons act as the main loudness control.
- **Lock-screen / notification controls (Media Session API):** Play/pause and current sound name on Android lock screen and Bluetooth/headphone buttons (**verified working on Android Chrome**).
- **Theme:** Automatic **Light / Dark mode** following system preference (`prefers-color-scheme`) with a warm bedtime palette — **linen & terracotta** (`#f7f2ea` / `#9a522f`) in light mode, **espresso & candlelit amber** (`#14100d` / `#e09b63`) in dark mode, matching icons.
- **Persistence:** Single versioned `localStorage` key (`wn_state_v1`) remembering last sound, volume, and custom timer duration (timer active state defaults to `Off` / forever on load).
- **PWA & Offline:** `manifest.webmanifest`, `192×192` + `512×512` (`any` + `maskable`) icons, `apple-touch-icon.png`, and a minimal `sw.js` precaching all files using relative paths for GitHub Pages.

---

## 3. Architecture & Technical Notes

- **Stack:** Plain HTML, CSS, and vanilla JavaScript + `manifest.webmanifest` + manual `sw.js`. Zero build step required; deployed directly to GitHub Pages via `.github/workflows/pages.yml`.
- **Gapless native `<audio>` engine (`audio.js`):** Renders a single `13.5s` stereo `24 kHz` 16-bit PCM WAV Blob (`~1.24 MB` RAM: `10.5s` phase-locked cycle + `3.0s` tail). Two `<audio>` elements share that Blob and alternate via a `1.4s` equal-power crossfade starting at `10.5s` — before EOF — so Android Chrome keeps native Media Session controls without `<audio loop>` seek snaps.
- **Relative paths:** Use `./` paths everywhere so GitHub Pages subpath hosting (`https://<user>.github.io/<repo>/`) works cleanly.

---

## 4. Non-Goals (for now)

- User accounts, cloud sync, or backend services.
- Recorded nature/music audio files.
- Complex multi-track mixers, 10-band EQs, binaural beats, or sleep analytics/tracking.
