# Quiet — White Noise PWA

A tiny, offline-first Progressive Web App for playing soothing background noise using the Web Audio API—**zero audio file downloads, zero frameworks, zero tracking**.

## Features

- **6 synthesized sounds (0 KB audio files):** Brown, Pink, White, Fan, Rain, and Ocean.
- **Warm default Tone slider:** Softens harsh high frequencies out of the box (low-pass filter).
- **Play forever by default + simple custom sleep timer** with gradual fade-out scheduled on the audio hardware clock.
- **Lock-screen Play / Pause controls** via the Media Session API (designed for Android Chrome).
- **Auto light / dark theme** matching system preference (`prefers-color-scheme`).
- **Offline-first PWA:** Minimal cache-first Service Worker using relative paths for GitHub Pages.

## Local Preview

Serve the repo root with any static HTTP server (Service Workers require `http://localhost` or `https://`):

```bash
python3 -m http.server 8000
```

## Documentation

See [`docs/`](./docs/) and [`AGENTS.md`](./AGENTS.md):

- [`docs/intent.md`](./docs/intent.md) — Goals, principles, and agreed feature scope.
- [`docs/research.md`](./docs/research.md) — Scientific literature summary and DSP/UX design notes.
- [`docs/plan.md`](./docs/plan.md) — Implementation plan and verification checklist.

## Deployment

Pushes to `main` deploy automatically to GitHub Pages via [`.github/workflows/pages.yml`](./.github/workflows/pages.yml).
