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
  - Updated `audio.js` keepalive from a `0.25s` pure-silence WAV to a **`10s` mono `8 kHz` 16-bit PCM Blob URL with `±1` LSB amplitude (`~-90 dBFS`)**.
  - **Other solutions evaluated (if keepalive still fails or we want even lower battery):**
    1. **Play generated sound directly in `<audio loop>` (recommended fallback):** Render a seamless `10–20s` uncompressed WAV Blob via `OfflineAudioContext` (or JS) and play it natively through `<audio>` while keeping `AudioContext` suspended. Uncompressed WAV avoids MP3 loop-padding gaps, guarantees native Android Audio Focus + lock-screen card, and eliminates dual audio pipelines. Trade-off: Tone slider re-renders on release/debounce (or uses Web Audio briefly while dragging).
    2. **`MediaStreamDestination` → `<audio>.srcObject`:** Pipes live Web Audio output into `<audio>`, avoiding a second buffer, but Chromium treats `MediaStream` sources as live/uncontrollable in several builds so lock-screen controls are less reliable.
    3. **Native Android wrapper (TWA / minimal shell):** Guarantees OS `MediaSessionService`, home-screen widget, and Quick Settings tile, at the cost of maintaining an APK.
    4. **OS setting check:** Ensure `Settings → Apps → Chrome → Notifications → Media playback` and Chrome `Site settings → Sound` are enabled.
- [ ] **Android Home Screen widgets vs. PWAs:** Pure web PWAs cannot register native Android launcher widgets (`AppWidgetProvider`). Workarounds: manifest `shortcuts` (long-press icon menu) or wrapping the PWA in a minimal Android shell (e.g., Trusted Web Activity / native widget) if a persistent home-screen play widget is ever needed.
- [ ] **Bluetooth & headphone play/pause:** Verify `navigator.mediaSession.setActionHandler('play' | 'pause' | 'stop')` works cleanly on Android lock screen and earbuds after the `10s` keepalive update.
- [ ] **CPU & battery check:** Verify the 3 reused stereo 6s looping `AudioBuffer`s + lightweight `BiquadFilterNode` + slow `OscillatorNode` LFO (Fan/Rain/Ocean) battery profile on Android.
- [ ] **Listening test:** Tune exact filter frequencies, Q factors, Ocean LFO period/depth, and default Tone position (`45%`, ~`2046 Hz`) by ear on both phone speakers and earbuds.

### Expected Efficiency, Data & Memory Budget (Current Build)
- **Network / disk data:** ~`12 KiB` gzipped app shell (`49.3 KiB` raw) + ~`76 KiB` PNG icons once; **`0 bytes`** thereafter (offline precached).
- **RAM (audio buffers at `48 kHz`):** Each `6s` stereo Float32 buffer = `~2.30 MB` (allocated lazily). Max `3` base buffers (`white`, `pink`, `brown`) = `~6.9 MB` + `~0.16 MB` keepalive WAV = **`~7 MB` audio RAM** (plus normal browser tab overhead).
- **CPU / battery:** Very low — no per-sample JS loop (`ScriptProcessorNode`/`AudioWorklet`), just native C++ buffer playback + 2–4 `BiquadFilterNode`s. Running the separate `8 kHz` keepalive `<audio>` adds a tiny dual-stream mixing cost; moving to direct `<audio loop>` WAV Blob playback removes even that overhead.
- **Note on sleep timer:** Countdown UI ticks every `500 ms` only while a timer is active (and Android throttles it while locked); actual fade-out runs on the hardware audio clock (`AudioContext.currentTime`).

### Verified Baseline Metrics (2026-12-28)
- App shell size (excluding icons): **50,508 bytes (`49.3 KiB`) raw**, **`12,252 bytes (12.0 KiB)` gzipped**.
- Decorrelated stereo base buffers (6s loop, 1s equal-power crossfade, 0.5s warmup, normalized at `48 kHz`):
  - `white`: RMS `0.1800`, peak `0.4346`, `0` NaNs.
  - `pink`: RMS `0.1800`, peak `0.7827`, `0` NaNs, loop seam delta `0.0337`.
  - `brown`: RMS `0.1800`, peak `0.7306`, `0` NaNs, loop seam delta `0.0375`.
- Sleep timer fade-out is scheduled directly on `AudioContext.currentTime` (up to `20s`, capped at `25%` of duration) so JS throttling while locked does not cause abrupt cuts.
- Verified at `390×844` mobile viewport: zero console errors, zero horizontal overflow, Play/Pause, sound switching, sliders, custom timer (`25m`) countdown, and HTTP `200` on `manifest.webmanifest`, `sw.js`, and `icons/icon-192.png`.
