# Scientific & Technical Research

**Last updated:** 2026-12-28

> Living document. Update this file whenever new scientific findings, psychoacoustic experiments, or Android Chrome PWA behaviors are learned.

---

## 1. Summary: What the Science Says About Sounds for Sleep & Focus

**Bottom line:** The strongest, most consistent benefit of steady background noise is **acoustic masking** in noisy environments (reducing the contrast between silence and sudden disruptions) and **personal auditory comfort**. Evidence that continuous noise inherently improves sleep in *quiet* rooms is weak and mixed—and recent 2026 lab studies flag potential REM/subjective trade-offs when continuous pink noise is played all night at 40–50 dBA.

This directly shapes our app:
- **No medical hype** inside the UI.
- **Offer warm, softer defaults** (Brown/Pink/Fan/Rain/Ocean + warm default Tone slider) instead of harsh raw white noise.
- **Keep a simple sleep timer easy to reach** even though playback defaults to continuous (`Off`).
- **Encourage low volume**—only loud enough to smooth out disruptions.

---

## 2. Peer-Reviewed Findings (PubMed)

### A. Overall Sleep Quality & Masking
- **Riedy et al. (2021)**, *Sleep Medicine Reviews* — *Noise as a sleep aid: A systematic review* ([PMID 33007706](https://pubmed.ncbi.nlm.nih.gov/33007706/), DOI: `10.1016/j.smrv.2020.101385`)
  - Reviewed 38 studies of continuous white/broadband noise.
  - Findings ranged from improved to disrupted sleep, with major heterogeneity in sound specs and measurements.
  - **GRADE evidence quality rated very low** for continuous noise improving sleep.
- **Capezuti et al. (2022)**, *Journal of Clinical Sleep Medicine* — *Systematic review: auditory stimulation and sleep* ([PMID 34964434](https://pubmed.ncbi.nlm.nih.gov/34964434/), DOI: `10.5664/jcsm.9860`)
  - PRISMA review across 9 databases: 34 studies (1,103 participants) covering white noise (18), pink noise (11), and multiaudio (6).
  - Positive sleep findings reported in 6/18 white noise (33%), 9/11 pink noise (81.9%), and 4/6 multiaudio (66.7%) studies. *(Note: raw study counts, not a head-to-head pooled effect size.)*
- **Ebben et al. (2021)**, *Sleep Medicine* — *The effects of white noise on sleep and duration in individuals living in a high noise environment in New York City* ([PMID 34049045](https://pubmed.ncbi.nlm.nih.gov/34049045/), DOI: `10.1016/j.sleep.2021.03.031`)
  - Small ABA trial (`N = 10` adults) using a mechanical white noise machine in high-noise NYC bedrooms (1-week baseline, 1-week treatment, 1-week washout) with diaries and actigraphy—supports masking specifically when environmental noise is already disturbing sleep.
- **Ding et al. (2025)**, *Sleep Medicine* — *Impact of white noise on sleep quality across age groups and in critically ill/non-critically ill patients: A systematic review and meta-analysis of randomized controlled trials* ([PMID 41151421](https://pubmed.ncbi.nlm.nih.gov/41151421/), DOI: `10.1016/j.sleep.2025.106869`)
  - Evaluates white noise RCTs across infants, adults, and older adults in ICU vs. non-ICU settings. *(Note: PubMed API record inspected was the methods/protocol text; update this entry if full published results table is pulled directly.)*
- **Vazzaz et al. (2025)**, *Sleep* — *Between sound and sleep: a perspective on Sonic Sleep Aids* ([PMID 41056369](https://pubmed.ncbi.nlm.nih.gov/41056369/), DOI: `10.1093/sleep/zsaf275`)
  - Notes findings on ambient sounds (white/pink noise) are inconclusive overall, with benefits most consistent in noisy/hospital masking contexts, and highlights that bedtime screen exposure conflicts with sleep hygiene.

### B. 2026 Conflict: Continuous Overnight Pink Noise
- **Basner et al. (2026)**, *Sleep* — *Efficacy of pink noise and earplugs for mitigating the effects of intermittent environmental noise exposure on sleep* ([PMID 41627391](https://pubmed.ncbi.nlm.nih.gov/41627391/), DOI: `10.1093/sleep/zsag001`)
  - `N = 25` healthy adults (mean age 28.5 ± 5.9 yrs), 7-night PSG lab study comparing quiet control, intermittent environmental noise (93 events, 45–65 dBA), continuous pink noise (40 or 50 dBA), earplugs, and combinations.
  - Environmental noise reduced N3 deep sleep (`p < .0001`), while **pink noise reduced REM sleep (`p < .001`)**. Layering pink noise over environmental noise worsened sleep structure despite small reductions in fragmentation/N3 loss. Earplugs prevented nearly all environmental noise effects (up to ~65 dBA). Subjective sleep, alertness, and mood were worse after both environmental noise and pink noise.
- **Vincens et al. (2026)**, *Communications Medicine* — *Pink noise reduces impact of traffic noise on sleep and the blood metabolome: a cross-over pilot study* ([PMID 41513961](https://pubmed.ncbi.nlm.nih.gov/41513961/), DOI: `10.1038/s43856-026-01380-5`, [PMC12901012](https://pmc.ncbi.nlm.nih.gov/articles/PMC12901012/))
  - Pilot cross-over study (`N = 12` healthy adults, 5 nights, continuous 45 dB pink noise vs. road/rail/air traffic 45–65 dB `LAS,max`).
  - Discrete traffic events elevated acute sleep fragmentation (ORP) and morning blood metabolites (lactic acid `p = 0.004`, leucine `p = 0.020`, acetone `p = 0.003`); continuous pink noise attenuated both the ORP fragmentation and those metabolite shifts toward baseline (`p > 0.1`). However, morning questionnaires still showed lower perceived sleep quality/depth during any noise exposure.
- **Interpretation:** In **genuinely quiet rooms**, continuous noise all night can carry REM/subjective downsides. In **noisy rooms** (traffic, neighbors, hallway noise), gentle masking can blunt acute fragmentation—though physical earplugs outperform broadband noise against loud intermittent peaks.

### C. Emotional Comfort by Noise Color
- **Færøvik et al. (2025)**, *Frontiers in Neuroscience* — *Put the control back in the control condition: are brown, pink, and white noise neutral control stimuli?* ([PMID 40352908](https://pubmed.ncbi.nlm.nih.gov/40352908/), DOI: `10.3389/fnins.2025.1488682`, [PMC12062116](https://pmc.ncbi.nlm.nih.gov/articles/PMC12062116/))
  - Two studies (`n = 84` and `n = 1,280`) using the GEMS-9 scale.
  - **Brown noise** was rated significantly more *sublime* (pleasant/calming) than pink and white noise.
  - **White noise** was rated significantly higher on *unease* than pink noise, brown noise, and voice recordings. (None of the three colored noises scored strictly neutral; all scored > 3/7 on unease.)

### D. Focus & Attention
- **Nigg et al. (2024)**, *JAACAP* — *Systematic Review and Meta-Analysis: Do White Noise or Pink Noise Help With Task Performance in Youth With Attention-Deficit/Hyperactivity Disorder or With Elevated Attention Problems?* ([PMID 38428577](https://pubmed.ncbi.nlm.nih.gov/38428577/), DOI: `10.1016/j.jaac.2023.12.014`, [PMC11283987](https://pmc.ncbi.nlm.nih.gov/articles/PMC11283987/))
  - `k = 13` randomized trials (`N = 335`): small, statistically significant task-performance benefit for **white and pink noise** (`g = 0.249`, 95% CI `[0.135, 0.363]`).
  - **Brown noise had zero eligible RCTs** in the meta-analysis—its focus popularity is currently anecdotal/preference-based.

### E. Natural Sounds (Ocean, Rain, Water) & Fan
- **Clinical/restorative soundscape review** ([PMID 29122270](https://pubmed.ncbi.nlm.nih.gov/29122270/), *Complementary Therapies in Clinical Practice*, 2017): pleasant natural sounds (gentle wind, ocean waves, birds) support perceived attention restoration and stress recovery compared with disruptive hospital noise.
- **External auditory stimulation review** ([PMC8838436](https://pmc.ncbi.nlm.nih.gov/articles/PMC8838436/), 2022): notes that wind, rain, and steady water flow fall acoustically inside the broadband noise family (closer to filtered pink/brown noise).
- **Fan:** Not a separate clinical category; acoustically it behaves as warm low-pass-filtered pink/brown noise with a soft constant hum/air-rush character. Widely liked because it avoids sharp high-frequency hiss.

### F. Volume Safety Guidelines
- **WHO Environmental Noise Guidelines** ([WHO Fact Sheet](https://www.who.int/europe/news-room/fact-sheets/item/noise)): recommends **< 30 dB(A)** in bedrooms at night for undisturbed quiet sleep.
- Combined with the 2026 lab studies (40–50 dBA continuous pink noise), a practical user guideline is: keep volume as low as still masks disruptive sounds, avoid placing the phone speaker right next to the ear, and consider a timer in quiet rooms.

---

## 3. Acoustic & DSP Design Recommendations

To make all 6 synthesized sounds genuinely pleasant (not harsh or robotic):

| Sound | Synthesis Approach | Why It Sounds Good |
| --- | --- | --- |
| **Brown** | Integrated white noise (leaky integrator) with gentle DC-blocking high-pass (~30 Hz) | Deep, velvety rumble; highest comfort rating in Færøvik (2025). |
| **Pink** | Paul Kellet / Voss-McCartney `-3 dB/oct` filter on white noise | Warm, balanced masking spectrum without harsh treble spike. |
| **White** | Uniform random buffer softened through the Tone low-pass filter | Retains full masking capability while default warmth tames unease. |
| **Fan** | Low-pass + mild mid-low bandpass on pink/brown noise + very subtle quiet low-frequency rumble (e.g., ~60–110 Hz gentle filtered bed) | Sounds like a soft bedroom box fan rather than static hiss; steady, zero jarring modulation. |
| **Rain** | Filtered pink noise bed + subtle high-shelf softened texture (no sharp clicky "droplets" that sound digital or wake sleepers) | Avoids sudden transient contrasts that trigger arousals during light sleep. |
| **Ocean** | Warm pink/brown noise driven by a **slow, asymmetric, gentle LFO** (~9–12s cycle) sweeping both gain and low-pass cutoff slightly (never dropping to full silence!) | Keeping a steady underlying floor prevents silence-to-sound contrast from startling sleepers while still evoking waves. |

- **Seamless loop crossfade:** Generate e.g. 6–10 seconds of noise per buffer with a smooth equal-power crossfade at the loop boundary so there is **zero audible click or repetitive seam**.
- **Default Tone slider:** Start around a comfortable warm roll-off (e.g., ~2–4 kHz gentle low-pass rather than wide open at 20 kHz, exact Hz tuned by ear during build).
- **Smooth fades:** Ramp gain smoothly on Play (~0.5–1.0s), Pause (~0.4–0.8s), sound switch (crossfade ~0.4s), and Sleep Timer end (~15–30s fade-out).
- **Volume normalization:** Match perceived loudness (RMS/approximate A-weighted balance) across all 6 presets so switching from White to Brown doesn't cause a sudden jump in loudness.

---

## 4. Open Technical Research Items (to update during build/testing)

- [x] **Android Chrome background Web Audio & Media Session notification requirement (2026-12-28):**
  - Per [Chrome's Media Session guide](https://developer.chrome.com/blog/media-session), **Web Audio alone does not request Android Audio Focus**; Chrome for Android requires an `HTMLMediaElement` (`<audio>`) playing **`>= 5s`** media to surface lock-screen/notification controls and avoid `AudioHardening` background muting (e.g. [bookorbit#2124](https://github.com/bookorbit/bookorbit/issues/2124)).
  - **Real-device test result:** The `10s` inaudible (`±1` LSB, `~-90 dBFS`) keepalive `<audio>` track alongside Web Audio still did **not** surface lock-screen controls on the user's Android device.
  - **Shipped & verified (`quiet-v4`):** Replaced the dual Web Audio + keepalive engine with a pure-JS RBJ biquad renderer synthesizing a seamless, phase-locked stereo `24 kHz` 16-bit PCM WAV Blob played directly through `<audio>`. **Verified on the user's real Android device: lock-screen Play/Pause button now works.**
  - **Gapless upgrade (`quiet-v5`):** Because single `<audio loop>` seeks back to byte `44` at EOF (causing an audible snap on Android Chrome despite smooth WAV data), `quiet-v5` renders **`13.5s`** (`10.5s` phase-locked cycle + `3.0s` overlap tail, **`1.24 MB` RAM**) shared across **two alternating `<audio>` elements** using a **`1.4s` equal-power crossfade** starting at `10.5s` — before EOF. Removed the Tone slider and hand-tuned all 6 presets for sleep + airplane cabin masking.
- [ ] **Android Home Screen widgets vs. PWAs:** Pure web PWAs cannot register native Android launcher widgets (`AppWidgetProvider`). Workarounds: manifest `shortcuts` (long-press icon menu) or wrapping the PWA in a minimal Android shell (e.g., Trusted Web Activity / native widget) if a persistent home-screen play widget is ever needed.
- [x] **Gapless crossfade & locked playback test (`quiet-v5`, 2026-12-28):** Confirmed working on the user's Android device (eliminates `<audio loop>` seek snap while preserving lock-screen Play/Pause). Uses the standard double-buffered crossfade pattern (`10.5s` cycle + `3.0s` tail + `loop = true` safety fallback for Doze timer jitter).
- [x] **Warm bedtime palette contrast (`quiet-v6`, 2026-12-28):** All light (`#f7f2ea` linen / `#9a522f` terracotta) and dark (`#14100d` espresso / `#e09b63` candlelit amber) text and accent pairings verified at **`5.20:1` – `15.45:1`** (WCAG AA+).
- [x] **Why not FM-style streaming? (2026-12-28):**
  - **Remote HTTP stream (Icecast/HLS):** Native `<audio>` controls, tiny RAM — *rejected* because it needs a backend server, fails offline/on airplanes, wakes the radio all night, and uses ~`28 MB/hr` (`~225 MB/night` at `64 kbps`).
  - **Local MSE (`MediaSource`):** Single `<audio>`, infinite offline — *rejected* because MSE does not accept raw PCM WAV (needs fMP4/WebM muxing or an Opus/AAC encoder), raises CPU/battery drain, and stalls if Android Doze pauses JS chunk appends.
  - **`MediaStreamDestination` → `<audio>.srcObject`:** Infinite gapless — *rejected* because live/durationless `MediaStream` sources often fail Chrome's Android Media Session lock-screen heuristic and cost more battery.
  - **Service Worker `ReadableStream` WAV:** Pure PCM without encoders — *rejected* because Android kills SWs mid-stream in background, `<audio>` range requests complicate fake-infinite WAV headers, and unknown duration risks losing lock-screen controls.
- [x] **Intermittent Android playback stop diagnosis (`quiet-v7`, 2026-12-28):**
  - **Root causes found in `audio.js`:**
    1. **Unconditional fade-out after `incoming.play()` rejection/delay:** `startLoopCrossfade()` and `crossfadeToNewSound()` started the fade `setInterval` *before* `incoming.play()` resolved and never cancelled it inside `.catch()`, so if Android blocked/stalled the secondary `<audio>` element, `fadeTimer` still faded `outgoing` to `0` and called `outgoing.pause()` → complete silence.
    2. **Mid-fade interruption:** If `incoming` paused during the overlap, `outgoing` was still faded out and paused instead of restored.
    3. **Stale `currentTime` ping-pong:** Async `currentTime = 0` resets could leave a newly active player appearing `>= 10.5s`, triggering rapid back-to-back handoffs.
    4. **Premature Blob URL revocation:** Rapid sound switching could revoke an old `blob:` URL after a fixed timeout while a player still referenced it.
  - **Fixes shipped in `quiet-v7`:** Wait for `incoming.play()` to resolve (and check `!incoming.paused`) before starting any fade; restore `outgoing` on rejection or mid-fade pause; add a `4s` handoff cooldown; track `pendingRevokes` and only revoke Blob URLs once neither player references them. Verified with 5 Node failure-mode regression tests.
  - **Separate OS check (if stops still happen after 30–60 min locked):** Android OEM battery optimization (`Settings → Apps → Chrome → Battery → Unrestricted`).
- [ ] **Listening test:** Fine-tune preset low-pass/high-pass cutoffs and Ocean swell depth on phone speakers, earbuds, and airplane conditions.

### Expected Efficiency, Data & Memory Budget (`quiet-v5`)
- **Network / disk data:** ~`12.2 KiB` gzipped app shell (`51,923` bytes raw) + ~`76 KiB` PNG icons once; **`0 bytes`** thereafter (offline precached).
- **RAM (active audio loop):** Single `13.5s` stereo `24 kHz` 16-bit PCM WAV Blob = **`1.24 MB`**, shared between both `<audio>` elements (old Blob URL revoked after switch crossfade).
- **CPU / battery:** **Minimal** — native `<audio>` decoding uncompressed PCM from memory with zero `AudioContext` running and zero per-sample JS loop while playing.
- **Equal-power overlap verification (Node, 2026-12-28):** All 6 presets produced `0` clips and `0` NaNs; overlap RMS matched steady head RMS within `0.02–0.3 dB` (`brown` `0.1687` vs `0.1755`, `pink` `0.1665` vs `0.1618`, `white` `0.1281` vs `0.1278`, `fan` `0.1634` vs `0.1651`, `rain` `0.1668` vs `0.1663`, `ocean` `0.1710` vs `0.1756`). One-time render times: `173–406 ms` (prewarmed at startup).
- **Loop-seam test (`quiet-v4`, 2026-12-28):** Across 60 renders (10 per preset), worst single-sample wrap jump `|x[0] - x[N-1]|` relative to average step was `1.90×` (`white`), `2.09×` (`fan`), `2.36×` (`rain`), `2.70×` (`pink`), `2.82×` (`ocean`), `2.98×` (`brown`) — confirming the WAV data itself was smooth and the snap came from HTML5 `<audio loop>` seeking at EOF.
- **Airplane cabin masking note:** Commercial jet cruise noise measures ~`75–85 dB(A)` dominated by low/mid rumble and airflow ([PMC12335551](https://pmc.ncbi.nlm.nih.gov/articles/PMC12335551/)). Warm **Brown** / **Fan** (steady low-mid energy) and soft-rolled **Pink** / **White** cover cabin drone and speech better than sharp high-frequency hiss.

### Verified Baseline Metrics (2026-12-28)
- App shell size (excluding icons): **50,508 bytes (`49.3 KiB`) raw**, **`12,252 bytes (12.0 KiB)` gzipped**.
- Decorrelated stereo base buffers (6s loop, 1s equal-power crossfade, 0.5s warmup, normalized at `48 kHz`):
  - `white`: RMS `0.1800`, peak `0.4346`, `0` NaNs.
  - `pink`: RMS `0.1800`, peak `0.7827`, `0` NaNs, loop seam delta `0.0337`.
  - `brown`: RMS `0.1800`, peak `0.7306`, `0` NaNs, loop seam delta `0.0375`.
- Sleep timer fade-out is scheduled directly on `AudioContext.currentTime` (up to `20s`, capped at `25%` of duration) so JS throttling while locked does not cause abrupt cuts.
- Verified at `390×844` mobile viewport: zero console errors, zero horizontal overflow, Play/Pause, sound switching, sliders, custom timer (`25m`) countdown, and HTTP `200` on `manifest.webmanifest`, `sw.js`, and `icons/icon-192.png`.
