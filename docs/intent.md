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
1. **Brown** — Deep, low-frequency rumble (`-6 dB/octave`). Rated most soothing / lowest unease in perceptual research.
2. **Pink** — Balanced warmth (`-3 dB/octave`). Natural-sounding masking bed.
3. **White** — Flat full-spectrum static (`0 dB/octave`). Strongest high-frequency masking, softened by the default tone control.
4. **Fan** — Warm low-pass-filtered pink/brown noise with a very subtle low mechanical resonance/air-rush character.
5. **Rain** — Soft filtered pink noise with gentle texture/layering (no harsh high-frequency hiss or jarring thunder).
6. **Ocean** — Slow, smooth, non-jarring swell modulation on warm pink/brown noise (long organic cycle so loops aren't obvious and crests don't startle).

### Controls & UX
- **Single large Play / Pause button** with smooth fade-in and fade-out ramps (no clicks or pops).
- **Sound picker** — Simple, calm grid/chips for the 6 sounds.
- **Tone / Warmth slider** — Primary sound-shaping control (low-pass filter) placed above Volume so users can soften harsh highs or brighten masking; **default tuned warm and comfortable** (not raw harsh hiss).
- **Volume slider** — Secondary control below Tone, **defaults to `100%`** so device hardware volume buttons act as the main loudness control.
- **Sleep timer:**
  - **Plays forever by default** (`Off`).
  - Simple custom timer design (e.g., quick tap chips plus an easy stepper/input for custom minutes) with a **gradual fade-out** before stopping so silence doesn't startle you awake.
- **Lock-screen / notification controls (Media Session API):** Play/pause and current sound name on Android lock screen and Bluetooth/headphone buttons.
- **Theme:** Automatic **Light / Dark mode** following system preference (`prefers-color-scheme`), with low-contrast, calm dark colors for bedside use.
- **Persistence:** Single versioned `localStorage` key (e.g., `wn_state_v1`) remembering last sound, volume, tone, and preferred timer duration (defaulting timer active state to Off/forever unless started).
- **PWA & Offline:** `manifest.webmanifest`, `192×192` + `512×512` (`any` + `maskable`) icons, `apple-touch-icon.png`, and a minimal `sw.js` precaching all files using relative paths for GitHub Pages.

---

## 3. Architecture & Technical Notes

- **Stack:** Plain HTML, CSS, and vanilla JavaScript + `manifest.webmanifest` + manual `sw.js`. Zero build step required (optional GitHub Actions workflow deploying the repo root or `src/` directly to GitHub Pages).
- **Relative paths:** Use `./` paths everywhere so GitHub Pages subpath hosting (`https://<user>.github.io/<repo>/`) works cleanly.
- **Android background playback:** Chrome on Android supports Web Audio playback while locked when initiated from a user gesture and paired with a silent/dummy `<audio>` element or Media Session integration—**must be verified on a real Android device** during testing, and any findings recorded in [`research.md`](./research.md).

---

## 4. Non-Goals (for now)

- User accounts, cloud sync, or backend services.
- Recorded nature/music audio files.
- Complex multi-track mixers, 10-band EQs, binaural beats, or sleep analytics/tracking.
