/**
 * Native <audio loop> procedural sound engine.
 * Synthesizes a seamless, phase-locked 10.5s stereo 24 kHz 16-bit WAV Blob
 * in pure JS (~0.96 MB RAM, 0 KB network) and plays it directly through an
 * HTMLMediaElement so Android Chrome grants full Audio Focus, shows native
 * lock-screen/notification Media Session controls, and uses minimal battery.
 */
(function () {
  "use strict";

  const SOUND_LABELS = {
    brown: "Brown",
    pink: "Pink",
    white: "White",
    fan: "Fan",
    rain: "Rain",
    ocean: "Ocean",
  };

  const SAMPLE_RATE = 24000; // 12 kHz Nyquist; < 1 MB per 10.5s stereo loop
  const LOOP_SECONDS = 10.5; // >= 5s for Android Media Session; 1 full Ocean swell
  const CROSSFADE_SECONDS = 1.25;
  const WARMUP_SECONDS = 0.4;
  const TARGET_RMS = 0.165;

  const FADE_IN_MS = 420;
  const FADE_OUT_MS = 320;

  function toneToCutoffHz(tone) {
    const t = Math.max(0, Math.min(100, Number(tone) || 0)) / 100;
    // Exponential map: 380 Hz (soft/warm) -> 11200 Hz (bright/open); 45% ≈ 1746 Hz
    return 380 * Math.pow(11200 / 380, t);
  }

  function volumeToGain(volume) {
    const v = Math.max(0, Math.min(100, Number(volume) || 0)) / 100;
    // Quadratic taper for fine control at low volumes while reaching 1.0 at 100%
    return v * v;
  }

  // RBJ Audio EQ Cookbook biquad filter (direct form I)
  function createBiquad(type, freq, sampleRate, Q, gainDb) {
    let b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    const q = Q || 0.7071;
    const maxFreq = sampleRate * 0.46;

    function setCoeffs(fc) {
      const f = fc < 20 ? 20 : fc > maxFreq ? maxFreq : fc;
      const w0 = (2 * Math.PI * f) / sampleRate;
      const cosW = Math.cos(w0);
      const sinW = Math.sin(w0);
      const alpha = sinW / (2 * q);
      let c0 = 1, c1 = 0, c2 = 0, d0 = 1, d1 = 0, d2 = 0;

      if (type === "lowpass") {
        c0 = (1 - cosW) * 0.5;
        c1 = 1 - cosW;
        c2 = c0;
        d0 = 1 + alpha;
        d1 = -2 * cosW;
        d2 = 1 - alpha;
      } else if (type === "highpass") {
        c0 = (1 + cosW) * 0.5;
        c1 = -(1 + cosW);
        c2 = c0;
        d0 = 1 + alpha;
        d1 = -2 * cosW;
        d2 = 1 - alpha;
      } else if (type === "bandpass") {
        c0 = alpha;
        c1 = 0;
        c2 = -alpha;
        d0 = 1 + alpha;
        d1 = -2 * cosW;
        d2 = 1 - alpha;
      } else if (type === "peaking") {
        const A = Math.pow(10, (gainDb || 0) / 40);
        c0 = 1 + alpha * A;
        c1 = -2 * cosW;
        c2 = 1 - alpha * A;
        d0 = 1 + alpha / A;
        d1 = -2 * cosW;
        d2 = 1 - alpha / A;
      }

      const inv = 1 / d0;
      b0 = c0 * inv;
      b1 = c1 * inv;
      b2 = c2 * inv;
      a1 = d1 * inv;
      a2 = d2 * inv;
    }

    setCoeffs(freq);

    return {
      updateFreq: setCoeffs,
      process(x) {
        const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x;
        y2 = y1;
        y1 = y;
        return y;
      },
    };
  }

  function renderPresetChannel(soundId, toneCutoffHz, length, fadeLen, warmupLen) {
    const total = warmupLen + length + fadeLen;
    const raw = new Float32Array(length + fadeLen);

    // Scalar state variables keep V8 tight-loop synthesis fast
    let p0 = 0, p1 = 0, p2 = 0, p3 = 0, p4 = 0, p5 = 0, p6 = 0;
    let br = 0, dcX = 0, dcY = 0;

    const toneLp = createBiquad("lowpass", toneCutoffHz, SAMPLE_RATE, 0.7071);
    const hpFreq =
      soundId === "brown" ? 36 :
      soundId === "white" ? 65 :
      soundId === "rain" ? 210 :
      soundId === "fan" ? 55 :
      soundId === "ocean" ? 52 : 45;
    const mainHp = createBiquad("highpass", hpFreq, SAMPLE_RATE, 0.7071);

    const brownLp = soundId === "brown" ? createBiquad("lowpass", 1450, SAMPLE_RATE, 0.7071) : null;
    const fanPeak = soundId === "fan" ? createBiquad("peaking", 165, SAMPLE_RATE, 1.2, 2.2) : null;
    const fanLp = soundId === "fan" ? createBiquad("lowpass", 880, SAMPLE_RATE, 0.7071) : null;
    const fanBedLp = soundId === "fan" ? createBiquad("lowpass", 180, SAMPLE_RATE, 0.7071) : null;
    const rainLp = soundId === "rain" ? createBiquad("lowpass", 3800, SAMPLE_RATE, 0.7071) : null;
    const rainMistBp = soundId === "rain" ? createBiquad("bandpass", 2500, SAMPLE_RATE, 0.65) : null;
    const rainRoofLp = soundId === "rain" ? createBiquad("lowpass", 340, SAMPLE_RATE, 0.7071) : null;
    const oceanSurfLp = soundId === "ocean" ? createBiquad("lowpass", 820, SAMPLE_RATE, 0.7071) : null;
    const oceanDeepLp = soundId === "ocean" ? createBiquad("lowpass", 210, SAMPLE_RATE, 0.7071) : null;

    // Integer harmonics of 1 / LOOP_SECONDS ensure phase-locked seamless modulation
    const twoPiOverLoop = (2 * Math.PI) / length;
    const modInterval = 64;

    for (let i = 0; i < total; i++) {
      let s = 0;

      if (soundId === "white") {
        s = mainHp.process(Math.random() * 2 - 1) * 0.36;
      } else if (soundId === "brown") {
        const w = Math.random() * 2 - 1;
        br = (br + 0.02 * w) / 1.02;
        const dc = br - dcX + 0.995 * dcY;
        dcX = br;
        dcY = dc;
        s = brownLp.process(mainHp.process(dc * 3.1));
      } else {
        const wp = Math.random() * 2 - 1;
        p0 = 0.99886 * p0 + wp * 0.0555179;
        p1 = 0.99332 * p1 + wp * 0.0750759;
        p2 = 0.96900 * p2 + wp * 0.1538520;
        p3 = 0.86650 * p3 + wp * 0.3104856;
        p4 = 0.55000 * p4 + wp * 0.5329522;
        p5 = -0.7616 * p5 - wp * 0.0168980;
        const pink = (p0 + p1 + p2 + p3 + p4 + p5 + p6 + wp * 0.5362) * 0.14;
        p6 = wp * 0.115926;

        if (soundId === "pink") {
          s = mainHp.process(pink);
        } else {
          const wb = Math.random() * 2 - 1;
          br = (br + 0.02 * wb) / 1.02;
          const brownSample = (br - dcX + 0.995 * dcY) * 3.1;
          dcX = br;
          dcY = brownSample / 3.1;
          const phasePos = i - warmupLen;

          if (soundId === "fan") {
            if ((i & (modInterval - 1)) === 0) {
              fanLp.updateFreq(880 + Math.sin(twoPiOverLoop * 2 * phasePos) * 55);
            }
            s = fanLp.process(fanPeak.process(mainHp.process(pink))) * 0.92 + fanBedLp.process(brownSample) * 0.48;
          } else if (soundId === "rain") {
            if ((i & (modInterval - 1)) === 0) {
              rainMistBp.updateFreq(2500 + Math.sin(twoPiOverLoop * phasePos) * 320);
            }
            const mistMod = 0.20 + Math.sin(twoPiOverLoop * 3 * phasePos) * 0.045;
            s =
              rainLp.process(mainHp.process(pink)) * 0.92 +
              rainMistBp.process(Math.random() * 2 - 1) * mistMod * 0.42 +
              rainRoofLp.process(brownSample) * 0.32;
          } else {
            // Ocean: 1 calm wave cycle per LOOP_SECONDS over a continuous surf floor
            const swell = Math.sin(twoPiOverLoop * phasePos);
            if ((i & (modInterval - 1)) === 0) {
              oceanSurfLp.updateFreq(820 + swell * 360);
            }
            s =
              oceanSurfLp.process(mainHp.process(pink)) * (0.76 + swell * 0.24) +
              oceanDeepLp.process(brownSample) * 0.56;
          }
        }
      }

      const out = toneLp.process(s);
      if (i >= warmupLen) {
        raw[i - warmupLen] = out;
      }
    }

    // Equal-power crossfade tail into head for a click-free loop seam
    const outBuf = new Float32Array(length);
    for (let i = 0; i < length; i++) {
      if (i < fadeLen) {
        const theta = (i / fadeLen) * (Math.PI / 2);
        outBuf[i] = raw[i] * Math.sin(theta) + raw[length + i] * Math.cos(theta);
      } else {
        outBuf[i] = raw[i];
      }
    }
    return outBuf;
  }

  function buildWavBlobUrl(soundId, tone) {
    const length = Math.floor(LOOP_SECONDS * SAMPLE_RATE);
    const fadeLen = Math.floor(CROSSFADE_SECONDS * SAMPLE_RATE);
    const warmupLen = Math.floor(WARMUP_SECONDS * SAMPLE_RATE);
    const cutoffHz = toneToCutoffHz(tone);

    const left = renderPresetChannel(soundId, cutoffHz, length, fadeLen, warmupLen);
    const right = renderPresetChannel(soundId, cutoffHz, length, fadeLen, warmupLen);

    // Perceived loudness trim: white sounds brighter/louder at equal RMS
    const presetTrim = soundId === "white" ? 0.78 : soundId === "brown" ? 1.08 : 1.0;

    let sumSq = 0;
    let maxAbs = 0;
    for (let i = 0; i < length; i++) {
      const l = left[i];
      const r = right[i];
      sumSq += l * l + r * r;
      const al = l < 0 ? -l : l;
      const ar = r < 0 ? -r : r;
      if (al > maxAbs) maxAbs = al;
      if (ar > maxAbs) maxAbs = ar;
    }
    const rms = Math.sqrt(sumSq / (length * 2)) || 1;
    let scale = (TARGET_RMS * presetTrim) / rms;
    // Guarantee zero clipping without altering perceived balance
    if (maxAbs * scale > 0.94) {
      scale = 0.94 / maxAbs;
    }

    // Interleaved stereo 16-bit PCM WAV
    const dataBytes = length * 4;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 2, true); // stereo
    view.setUint32(24, SAMPLE_RATE, true);
    view.setUint32(28, SAMPLE_RATE * 4, true);
    view.setUint16(32, 4, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, dataBytes, true);

    let offset = 44;
    for (let i = 0; i < length; i++) {
      view.setInt16(offset, Math.round(left[i] * scale * 32767), true);
      view.setInt16(offset + 2, Math.round(right[i] * scale * 32767), true);
      offset += 4;
    }

    return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
  }

  class SoundEngine {
    constructor() {
      this.audio = null;
      this.currentUrl = null;
      this.renderedKey = "";
      this.isPlaying = false;
      this.isSwappingSource = false;
      this.currentSound = "brown";
      this.volume = 100;
      this.tone = 45;
      this.fadeTimer = null;
      this.sleepFadeMultiplier = 1;
      this.toneDebounce = null;
      this.onExternalStateChange = null;
    }

    ensureAudio() {
      if (this.audio) return this.audio;
      const el = new Audio();
      el.loop = true;
      el.preload = "auto";
      el.setAttribute("playsinline", "");
      el.setAttribute("aria-hidden", "true");

      // Sync UI if OS/Android pauses or resumes playback externally (e.g., phone call)
      el.addEventListener("pause", () => {
        if (this.isSwappingSource) return;
        if (this.isPlaying) {
          this.isPlaying = false;
          this.cancelVolumeRamp();
          if (this.onExternalStateChange) this.onExternalStateChange(false);
        }
      });
      el.addEventListener("play", () => {
        this.isSwappingSource = false;
        if (!this.isPlaying) {
          this.isPlaying = true;
          if (this.onExternalStateChange) this.onExternalStateChange(true);
        }
      });

      this.audio = el;
      return el;
    }

    ensureRendered(soundId, tone) {
      const targetSound = soundId || this.currentSound;
      const targetTone = tone !== undefined ? tone : this.tone;
      const key = `${targetSound}:${targetTone}`;
      const el = this.ensureAudio();
      if (this.renderedKey === key && this.currentUrl) return;

      const nextUrl = buildWavBlobUrl(targetSound, targetTone);
      const oldUrl = this.currentUrl;
      this.currentUrl = nextUrl;
      this.renderedKey = key;
      this.isSwappingSource = this.isPlaying;
      el.src = nextUrl;

      if (oldUrl) {
        setTimeout(() => URL.revokeObjectURL(oldUrl), 1000);
      }
      if (!this.isPlaying) {
        this.isSwappingSource = false;
      }
    }

    prewarm() {
      try {
        this.ensureRendered(this.currentSound, this.tone);
      } catch (_) {}
    }

    cancelVolumeRamp() {
      if (this.fadeTimer !== null) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }

    rampVolumeTo(targetGain, durationMs, onDone) {
      const el = this.ensureAudio();
      this.cancelVolumeRamp();
      const clampedTarget = Math.max(0, Math.min(1, targetGain));
      const startGain = el.volume;
      const startTime = Date.now();

      if (durationMs <= 0) {
        el.volume = clampedTarget;
        if (onDone) onDone();
        return;
      }

      this.fadeTimer = setInterval(() => {
        const progress = Math.min(1, (Date.now() - startTime) / durationMs);
        el.volume = Math.max(0, Math.min(1, startGain + (clampedTarget - startGain) * progress));
        if (progress >= 1) {
          this.cancelVolumeRamp();
          if (onDone) onDone();
        }
      }, 25);
    }

    applyEffectiveVolume() {
      if (!this.audio) return;
      this.audio.volume = Math.max(0, Math.min(1, volumeToGain(this.volume) * this.sleepFadeMultiplier));
    }

    async play(soundId) {
      if (soundId) this.currentSound = soundId;
      clearTimeout(this.toneDebounce);
      this.sleepFadeMultiplier = 1;

      const el = this.ensureAudio();
      this.ensureRendered(this.currentSound, this.tone);

      const target = volumeToGain(this.volume);
      // Start slightly above zero so Android recognizes active audible playback immediately
      el.volume = Math.min(target, Math.max(0.05, target * 0.15));
      this.isPlaying = true;
      await el.play();
      this.rampVolumeTo(target, FADE_IN_MS);
    }

    setSound(soundId) {
      this.currentSound = soundId;
      clearTimeout(this.toneDebounce);
      if (!this.isPlaying) {
        this.ensureRendered(soundId, this.tone);
        return;
      }
      this.ensureRendered(soundId, this.tone);
      const target = volumeToGain(this.volume) * this.sleepFadeMultiplier;
      this.audio.volume = Math.min(target, Math.max(0.05, target * 0.25));
      this.audio.play().catch(() => {
        this.isSwappingSource = false;
      });
      this.rampVolumeTo(target, 280);
    }

    pause(immediate) {
      if (!this.audio) {
        this.isPlaying = false;
        return;
      }
      this.isPlaying = false;
      this.isSwappingSource = false;
      clearTimeout(this.toneDebounce);

      if (immediate) {
        this.cancelVolumeRamp();
        this.audio.pause();
        this.sleepFadeMultiplier = 1;
        return;
      }

      this.rampVolumeTo(0, FADE_OUT_MS, () => {
        if (!this.isPlaying && this.audio) {
          this.audio.pause();
        }
      });
    }

    setVolume(volume) {
      this.volume = Math.max(0, Math.min(100, Number(volume) || 0));
      if (!this.audio || !this.isPlaying) return;
      this.cancelVolumeRamp();
      this.applyEffectiveVolume();
    }

    setTone(tone) {
      this.tone = Math.max(0, Math.min(100, Number(tone) || 0));
      clearTimeout(this.toneDebounce);
      this.toneDebounce = setTimeout(() => {
        const wasPlaying = this.isPlaying;
        this.ensureRendered(this.currentSound, this.tone);
        if (wasPlaying && this.audio) {
          this.applyEffectiveVolume();
          this.audio.play().catch(() => {
            this.isSwappingSource = false;
          });
        }
      }, 150);
    }

    setSleepFadeFactor(factor) {
      this.sleepFadeMultiplier = Math.max(0, Math.min(1, factor));
      if (!this.isPlaying || !this.audio) return;
      this.cancelVolumeRamp();
      this.applyEffectiveVolume();
    }
  }

  window.SoundEngine = SoundEngine;
  window.SOUND_LABELS = SOUND_LABELS;
})();
