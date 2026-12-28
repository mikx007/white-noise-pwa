# Agent Instructions

Welcome! This repository hosts a minimal, offline-first, zero-audio-file white noise Progressive Web App (PWA) deployed via GitHub Pages (public repo).

## Documentation Workflow (`docs/`)

This repo **must** maintain a `docs/` folder as the living source of truth:

- `docs/intent.md` — Product goals, UX principles, scope decisions, and constraints.
- `docs/research.md` — Evidence base, acoustic/DSP findings, platform quirks (especially Android Chrome Web Audio & Media Session), and citations.
- `docs/plan.md` — Current implementation plan, milestones, and open questions.

### Agent Responsibility

**Whenever you learn something new**—whether from scientific/acoustic research, browser behavior testing on Android, UX feedback, or technical trade-offs—**update the relevant file in `docs/` (`docs/plan.md`, `docs/research.md`, and/or `docs/intent.md`) as part of the same task.**

- Keep entries concise, dated, and grounded (include PMIDs/DOIs/URLs for scientific claims and exact browser/OS versions for device findings).
- Do not let `docs/` drift out of sync with the code.

## Core Engineering Constraints

- **Tiny footprint:** Target `< 50 KB` total app payload (excluding icons). No heavy frameworks, no external font downloads, no bundled MP3/OGG audio files.
- **Procedural audio:** Synthesize all sounds with the Web Audio API using precomputed seamless looping buffers (plus lightweight low-frequency modulation only where needed) to keep memory and battery usage minimal.
- **Relative URLs for GitHub Pages:** Served from `https://<user>.github.io/<repo>/`. Always use relative paths (`./sw.js`, `./manifest.webmanifest`, `./icons/...`) so the app works from a repo subpath without hardcoding the origin.
- **Offline-first:** Every static asset must be precached by `sw.js`. Verify offline reload works after first load.
- **Simple, accessible UX:** Primary target is **Android Chrome** (installed PWA). Auto light/dark theme via `prefers-color-scheme`, large touch targets, `Media Session` lock-screen play/pause, play-forever default with a simple custom sleep timer, and a gentle default tone/volume.
- **No hype claims:** Copy inside the app should stay calm and factual—avoid claiming sounds clinically "cure insomnia" or "boost deep sleep" (see `docs/research.md`).
