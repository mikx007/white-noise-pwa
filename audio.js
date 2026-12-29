/**
 * Gapless dual-<audio> procedural sound engine.
 * Synthesizes a 13.5s stereo 24 kHz 16-bit WAV Blob (~1.24 MB RAM, 0 KB network)
 * consisting of a 10.5s primary cycle plus a 3.0s overlap tail with phase-locked
 * modulation. Two HTMLAudioElements alternate via a 1.4s equal-power crossfade
 * starting at 10.5s — before EOF — so Android Chrome keeps native Media Session
 * lock-screen controls without the <audio loop> seek snap.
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

  const SAMPLE_RATE = 24000; // 12 kHz Nyquist
  const CYCLE_SECONDS = 10.5; // >= 5s for Android Media Session; 1 full Ocean swell
  const TAIL_SECONDS = 3.0; // Safety margin past CYCLE_SECONDS before EOF
  const TOTAL_SECONDS = CYCLE_SECONDS + TAIL_SECONDS; // 13.5s (~1.24 MB)
  const WARMUP_SECONDS = 0.4;
  const CROSSFADE_MS = 1400; // Equal-power handoff window (10.5s -> 11.9s)
  const TARGET_RMS = 0.165;

  const FADE_IN_MS = 420;
  const FADE_OUT_MS = 320;
  const SWITCH_FADE_MS = 320;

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

  function renderPresetChannel(soundId, totalLen, cycleLen, warmupLen) {
    const total = warmupLen + totalLen;
    const outBuf = new Float32Array(totalLen);

    // Scalar state variables keep V8 tight-loop synthesis fast
    let p0 = 0, p1 = 0, p2 = 0, p3 = 0, p4 = 0, p5 = 0, p6 = 0;
    let br = 0, dcX = 0, dcY = 0;

    // Presets hand-tuned for both sleep comfort and airplane cabin masking (no Tone slider)
    const hpFreq =
      soundId === "brown" ? 36 :
      soundId === "white" ? 60 :
      soundId === "rain" ? 200 :
      soundId === "fan" ? 50 :
      soundId === "ocean" ? 48 : 42;
    const mainHp = createBiquad("highpass", hpFreq, SAMPLE_RATE, 0.7071);

    const brownLp = soundId === "brown" ? createBiquad("lowpass", 1200, SAMPLE_RATE, 0.7071) : null;
    const pinkLp = soundId === "pink" ? createBiquad("lowpass", 2800, SAMPLE_RATE, 0.7071) : null;
    const whiteLp = soundId === "white" ? createBiquad("lowpass", 4200, SAMPLE_RATE, 0.7071) : null;
    const fanPeak = soundId === "fan" ? createBiquad("peaking", 165, SAMPLE_RATE, 1.2, 2.4) : null;
    const fanLp = soundId === "fan" ? createBiquad("lowpass", 860, SAMPLE_RATE, 0.7071) : null;
    const fanBedLp = soundId === "fan" ? createBiquad("lowpass", 190, SAMPLE_RATE, 0.7071) : null;
    const rainLp = soundId === "rain" ? createBiquad("lowpass", 3000, SAMPLE_RATE, 0.7071) : null;
    const rainMistBp = soundId === "rain" ? createBiquad("bandpass", 2200, SAMPLE_RATE, 0.65) : null;
    const rainRoofLp = soundId === "rain" ? createBiquad("lowpass", 320, SAMPLE_RATE, 0.7071) : null;
    const oceanSurfLp = soundId === "ocean" ? createBiquad("lowpass", 740, SAMPLE_RATE, 0.7071) : null;
    const oceanDeepLp = soundId === "ocean" ? createBiquad("lowpass", 200, SAMPLE_RATE, 0.7071) : null;

    // Integer harmonics of 1 / CYCLE_SECONDS align LFO phase at 0s and 10.5s handoff
    const twoPiOverCycle = (2 * Math.PI) / cycleLen;
    const modInterval = 64;

    for (let i = 0; i < total; i++) {
      let s = 0;

      if (soundId === "white") {
        s = whiteLp.process(mainHp.process(Math.random() * 2 - 1)) * 0.42;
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
          s = pinkLp.process(mainHp.process(pink));
        } else {
          const wb = Math.random() * 2 - 1;
          br = (br + 0.02 * wb) / 1.02;
          const brownSample = (br - dcX + 0.995 * dcY) * 3.1;
          dcX = br;
          dcY = brownSample / 3.1;
          const phasePos = i - warmupLen;

          if (soundId === "fan") {
            if ((i & (modInterval - 1)) === 0) {
              fanLp.updateFreq(860 + Math.sin(twoPiOverCycle * 2 * phasePos) * 50);
            }
            s = fanLp.process(fanPeak.process(mainHp.process(pink))) * 0.92 + fanBedLp.process(brownSample) * 0.52;
          } else if (soundId === "rain") {
            if ((i & (modInterval - 1)) === 0) {
              rainMistBp.updateFreq(2200 + Math.sin(twoPiOverCycle * phasePos) * 280);
            }
            const mistMod = 0.18 + Math.sin(twoPiOverCycle * 3 * phasePos) * 0.04;
            s =
              rainLp.process(mainHp.process(pink)) * 0.92 +
              rainMistBp.process(Math.random() * 2 - 1) * mistMod * 0.4 +
              rainRoofLp.process(brownSample) * 0.34;
          } else {
            // Ocean: 1 calm wave cycle per CYCLE_SECONDS over a continuous surf floor
            const swell = Math.sin(twoPiOverCycle * phasePos);
            if ((i & (modInterval - 1)) === 0) {
              oceanSurfLp.updateFreq(740 + swell * 340);
            }
            s =
              oceanSurfLp.process(mainHp.process(pink)) * (0.76 + swell * 0.24) +
              oceanDeepLp.process(brownSample) * 0.56;
          }
        }
      }

      if (i >= warmupLen) {
        outBuf[i - warmupLen] = s;
      }
    }

    return outBuf;
  }

  function buildWavBlobUrl(soundId) {
    const totalLen = Math.floor(TOTAL_SECONDS * SAMPLE_RATE);
    const cycleLen = Math.floor(CYCLE_SECONDS * SAMPLE_RATE);
    const warmupLen = Math.floor(WARMUP_SECONDS * SAMPLE_RATE);

    const left = renderPresetChannel(soundId, totalLen, cycleLen, warmupLen);
    const right = renderPresetChannel(soundId, totalLen, cycleLen, warmupLen);

    // Perceived loudness trim: white sounds brighter/louder at equal RMS
    const presetTrim = soundId === "white" ? 0.78 : soundId === "brown" ? 1.08 : 1.0;

    let sumSq = 0;
    let maxAbs = 0;
    for (let i = 0; i < totalLen; i++) {
      const l = left[i];
      const r = right[i];
      sumSq += l * l + r * r;
      const al = l < 0 ? -l : l;
      const ar = r < 0 ? -r : r;
      if (al > maxAbs) maxAbs = al;
      if (ar > maxAbs) maxAbs = ar;
    }
    const rms = Math.sqrt(sumSq / (totalLen * 2)) || 1;
    let scale = (TARGET_RMS * presetTrim) / rms;
    if (maxAbs * scale > 0.94) {
      scale = 0.94 / maxAbs;
    }

    const dataBytes = totalLen * 4;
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
    for (let i = 0; i < totalLen; i++) {
      view.setInt16(offset, Math.round(left[i] * scale * 32767), true);
      view.setInt16(offset + 2, Math.round(right[i] * scale * 32767), true);
      offset += 4;
    }

    return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
  }

  class SoundEngine {
    constructor() {
      this.players = [null, null];
      this.activeIdx = 0;
      this.currentUrl = null;
      this.renderedSound = "";
      this.isPlaying = false;
      this.isCrossfading = false;
      this.currentSound = "brown";
      this.volume = 100;
      this.sleepFadeMultiplier = 1;
      this.fadeTimer = null;
      this.monitorTimer = null;
      this.lastHandoffAt = 0;
      this.pendingRevokes = new Set();
      this.onExternalStateChange = null;
    }

    createPlayer(idx) {
      const el = new Audio();
      // Safety fallback only: crossfade hands off at 10.5s, well before 13.5s EOF
      el.loop = true;
      el.preload = "auto";
      el.setAttribute("playsinline", "");
      el.setAttribute("aria-hidden", "true");

      el.addEventListener("timeupdate", () => {
        if (this.isPlaying && idx === this.activeIdx && !this.isCrossfading) {
          if (el.currentTime >= CYCLE_SECONDS) {
            this.startLoopCrossfade();
          }
        }
      });

      el.addEventListener("pause", () => {
        if (idx !== this.activeIdx || this.isCrossfading) return;
        if (this.isPlaying) {
          this.isPlaying = false;
          this.stopTimers();
          if (this.onExternalStateChange) this.onExternalStateChange(false);
        }
      });

      el.addEventListener("play", () => {
        if (idx !== this.activeIdx) return;
        if (!this.isPlaying) {
          this.isPlaying = true;
          this.startMonitor();
          if (this.onExternalStateChange) this.onExternalStateChange(true);
        }
      });

      return el;
    }

    ensurePlayers() {
      if (!this.players[0]) this.players[0] = this.createPlayer(0);
      if (!this.players[1]) this.players[1] = this.createPlayer(1);
    }

    getEffectiveGain() {
      return Math.max(0, Math.min(1, volumeToGain(this.volume) * this.sleepFadeMultiplier));
    }

    flushUnusedUrls() {
      if (!this.pendingRevokes.size) return;
      const inUse = new Set([
        this.currentUrl,
        this.players[0] ? this.players[0].src : null,
        this.players[1] ? this.players[1].src : null,
      ]);
      for (const url of Array.from(this.pendingRevokes)) {
        if (!inUse.has(url)) {
          try { URL.revokeObjectURL(url); } catch (_) {}
          this.pendingRevokes.delete(url);
        }
      }
    }

    ensureRendered(soundId) {
      const targetSound = soundId || this.currentSound;
      this.ensurePlayers();
      if (this.renderedSound === targetSound && this.currentUrl) return;

      const nextUrl = buildWavBlobUrl(targetSound);
      const oldUrl = this.currentUrl;
      this.currentUrl = nextUrl;
      this.renderedSound = targetSound;

      if (!this.isPlaying) {
        this.players[0].src = nextUrl;
        this.players[1].src = nextUrl;
      } else {
        this.players[1 - this.activeIdx].src = nextUrl;
      }
      if (oldUrl && oldUrl !== nextUrl) {
        this.pendingRevokes.add(oldUrl);
        setTimeout(() => this.flushUnusedUrls(), SWITCH_FADE_MS + 1500);
      }
    }

    prewarm() {
      try {
        this.ensureRendered(this.currentSound);
      } catch (_) {}
    }

    stopTimers() {
      if (this.fadeTimer !== null) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      if (this.monitorTimer !== null) {
        clearInterval(this.monitorTimer);
        this.monitorTimer = null;
      }
    }

    startMonitor() {
      if (this.monitorTimer !== null) clearInterval(this.monitorTimer);
      this.monitorTimer = setInterval(() => {
        if (!this.isPlaying || this.isCrossfading) return;
        const active = this.players[this.activeIdx];
        if (active && active.currentTime >= CYCLE_SECONDS) {
          this.startLoopCrossfade();
        }
      }, 150);
    }

    runSafeCrossfade(outIdx, inIdx, durationMs, resetOutgoingSrc) {
      const outgoing = this.players[outIdx];
      const incoming = this.players[inIdx];
      const expectedSoundUrl = this.currentUrl;

      this.isCrossfading = true;
      if (incoming.src !== expectedSoundUrl) {
        incoming.src = expectedSoundUrl;
      }
      try {
        incoming.currentTime = 0;
      } catch (_) {}
      incoming.volume = 0;

      let handoffStarted = false;

      const abortHandoff = () => {
        if (handoffStarted) return;
        // Never silence or pause outgoing if incoming failed to start
        this.activeIdx = outIdx;
        this.isCrossfading = false;
        this.lastHandoffAt = Date.now();
        if (this.isPlaying) {
          outgoing.volume = this.getEffectiveGain();
        }
      };

      const beginFade = () => {
        if (handoffStarted) return;
        if (!this.isPlaying || !this.isCrossfading || incoming.paused) {
          abortHandoff();
          return;
        }
        handoffStarted = true;
        this.activeIdx = inIdx;
        this.lastHandoffAt = Date.now();

        const startTime = Date.now();
        if (this.fadeTimer !== null) clearInterval(this.fadeTimer);
        this.fadeTimer = setInterval(() => {
          if (!this.isPlaying) {
            clearInterval(this.fadeTimer);
            this.fadeTimer = null;
            this.isCrossfading = false;
            return;
          }
          // If incoming gets interrupted/paused mid-fade, keep outgoing audible instead of stopping
          if (incoming.paused) {
            clearInterval(this.fadeTimer);
            this.fadeTimer = null;
            this.activeIdx = outIdx;
            outgoing.volume = this.getEffectiveGain();
            this.isCrossfading = false;
            return;
          }

          const t = Math.min(1, (Date.now() - startTime) / durationMs);
          const eff = this.getEffectiveGain();
          const theta = t * (Math.PI / 2);
          outgoing.volume = Math.max(0, Math.min(1, eff * Math.cos(theta)));
          incoming.volume = Math.max(0, Math.min(1, eff * Math.sin(theta)));

          if (t >= 1) {
            clearInterval(this.fadeTimer);
            this.fadeTimer = null;
            outgoing.pause();
            if (resetOutgoingSrc) {
              outgoing.src = this.currentUrl;
            }
            try {
              outgoing.currentTime = 0;
            } catch (_) {}
            if (this.isPlaying) {
              incoming.volume = eff;
            }
            this.isCrossfading = false;
            this.flushUnusedUrls();
          }
        }, 25);
      };

      let playPromise;
      try {
        playPromise = incoming.play();
      } catch (_) {
        abortHandoff();
        return;
      }
      if (playPromise && typeof playPromise.then === "function") {
        playPromise.then(beginFade, abortHandoff);
      } else {
        beginFade();
      }
    }

    startLoopCrossfade() {
      if (!this.isPlaying || this.isCrossfading) return;
      // Cooldown prevents stale async currentTime=0 from ping-ponging A <-> B
      if (Date.now() - this.lastHandoffAt < 4000) return;
      const outIdx = this.activeIdx;
      this.runSafeCrossfade(outIdx, 1 - outIdx, CROSSFADE_MS, false);
    }

    crossfadeToNewSound() {
      const outIdx = this.activeIdx;
      this.runSafeCrossfade(outIdx, 1 - outIdx, SWITCH_FADE_MS, true);
    }

    async play(soundId) {
      if (soundId) this.currentSound = soundId;
      this.sleepFadeMultiplier = 1;
      this.stopTimers();
      this.isCrossfading = false;

      this.ensureRendered(this.currentSound);
      const active = this.players[this.activeIdx];
      const standby = this.players[1 - this.activeIdx];
      standby.pause();
      if (active.src !== this.currentUrl) active.src = this.currentUrl;
      if (standby.src !== this.currentUrl) standby.src = this.currentUrl;

      const target = this.getEffectiveGain();
      active.volume = Math.min(target, Math.max(0.05, target * 0.15));
      this.isPlaying = true;
      await active.play();
      this.startMonitor();

      const startGain = active.volume;
      const startTime = Date.now();
      this.fadeTimer = setInterval(() => {
        const t = Math.min(1, (Date.now() - startTime) / FADE_IN_MS);
        const eff = this.getEffectiveGain();
        active.volume = Math.max(0, Math.min(1, startGain + (eff - startGain) * t));
        if (t >= 1) {
          clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
      }, 25);
    }

    setSound(soundId) {
      this.currentSound = soundId;
      if (!this.isPlaying) {
        this.ensureRendered(soundId);
        return;
      }
      if (this.renderedSound === soundId) return;
      this.ensureRendered(soundId);
      this.crossfadeToNewSound();
    }

    pause(immediate) {
      this.isPlaying = false;
      this.isCrossfading = false;
      this.stopTimers();

      if (!this.players[0]) return;
      const active = this.players[this.activeIdx];
      const standby = this.players[1 - this.activeIdx];
      standby.pause();

      if (immediate) {
        active.pause();
        this.sleepFadeMultiplier = 1;
        return;
      }

      const startGain = active.volume;
      const startTime = Date.now();
      this.fadeTimer = setInterval(() => {
        const t = Math.min(1, (Date.now() - startTime) / FADE_OUT_MS);
        active.volume = Math.max(0, Math.min(1, startGain * (1 - t)));
        if (t >= 1) {
          clearInterval(this.fadeTimer);
          this.fadeTimer = null;
          if (!this.isPlaying) active.pause();
        }
      }, 25);
    }

    setVolume(volume) {
      this.volume = Math.max(0, Math.min(100, Number(volume) || 0));
      if (!this.isPlaying || this.isCrossfading || !this.players[this.activeIdx]) return;
      if (this.fadeTimer !== null) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      this.players[this.activeIdx].volume = this.getEffectiveGain();
    }

    setSleepFadeFactor(factor) {
      this.sleepFadeMultiplier = Math.max(0, Math.min(1, factor));
      if (!this.isPlaying || this.isCrossfading || !this.players[this.activeIdx]) return;
      if (this.fadeTimer !== null) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      this.players[this.activeIdx].volume = this.getEffectiveGain();
    }
  }

  window.SoundEngine = SoundEngine;
  window.SOUND_LABELS = SOUND_LABELS;
})();
