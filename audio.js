/**
 * Procedural Web Audio noise engine.
 * Reuses 3 decorrelated stereo seamless-looping base buffers (white, pink, brown)
 * and shapes Fan, Rain, and Ocean with lightweight filters and slow LFOs.
 * Zero audio files downloaded; low CPU and memory usage.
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

  const BUFFER_SECONDS = 6;
  const CROSSFADE_SECONDS = 1;
  const WARMUP_SECONDS = 0.5;
  const TARGET_RMS = 0.18;

  const FADE_IN_S = 0.6;
  const FADE_OUT_S = 0.45;
  const SWITCH_FADE_OUT_S = 0.35;
  const SWITCH_FADE_IN_S = 0.45;

  function createKeepAliveWavUrl() {
    // 10s mono 8 kHz 16-bit PCM Blob URL with inaudible ±1 LSB samples (~-90 dBFS).
    // Chrome on Android requires >= 5s non-silent HTMLMediaElement playback to show
    // Media Session lock-screen/notification controls and avoid background muting.
    const sampleRate = 8000;
    const durationSeconds = 10;
    const numSamples = sampleRate * durationSeconds;
    const dataBytes = numSamples * 2;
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
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true); // block align
    view.setUint16(34, 16, true); // bits per sample
    writeStr(36, "data");
    view.setUint32(40, dataBytes, true);
    for (let i = 0; i < numSamples; i++) {
      // Gentle ±1 LSB dither so samples are non-zero yet far below audible floor
      view.setInt16(44 + i * 2, i % 2 === 0 ? 1 : -1, true);
    }
    if (typeof Blob !== "undefined" && typeof URL !== "undefined" && URL.createObjectURL) {
      return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
    }
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return "data:audio/wav;base64," + btoa(binary);
  }

  function toneToCutoffHz(tone) {
    const t = Math.max(0, Math.min(100, Number(tone) || 0)) / 100;
    // Exponential map: 380 Hz (soft/warm) -> 16000 Hz (bright/open); 45% ≈ 2046 Hz
    return 380 * Math.pow(16000 / 380, t);
  }

  function volumeToGain(volume) {
    const v = Math.max(0, Math.min(100, Number(volume) || 0)) / 100;
    // Quadratic taper gives finer control at low bedroom volumes
    return v * v * 0.9;
  }

  function fillChannel(target, kind, sampleRate) {
    const loopLen = target.length;
    const fadeLen = Math.min(Math.floor(CROSSFADE_SECONDS * sampleRate), Math.floor(loopLen / 3));
    const warmupLen = Math.floor(WARMUP_SECONDS * sampleRate);
    const total = warmupLen + loopLen + fadeLen;
    const raw = new Float32Array(loopLen + fadeLen);

    // Pink (Paul Kellet 7-state)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    // Brown (leaky integrator + 1-pole DC blocker)
    let brown = 0;
    let dcX = 0;
    let dcY = 0;

    for (let i = 0; i < total; i++) {
      const white = Math.random() * 2 - 1;
      let sample = white;

      if (kind === "pink") {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        sample = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
      } else if (kind === "brown") {
        brown = (brown + 0.02 * white) / 1.02;
        const dcOut = brown - dcX + 0.996 * dcY;
        dcX = brown;
        dcY = dcOut;
        sample = dcOut * 3.5;
      }

      if (i >= warmupLen) {
        raw[i - warmupLen] = sample;
      }
    }

    // Equal-power crossfade tail into head for a seamless, click-free loop
    for (let i = 0; i < loopLen; i++) {
      if (i < fadeLen) {
        const theta = (i / fadeLen) * (Math.PI / 2);
        target[i] = raw[i] * Math.sin(theta) + raw[loopLen + i] * Math.cos(theta);
      } else {
        target[i] = raw[i];
      }
    }

    // RMS normalize so all base buffers start at a consistent safe level
    let sumSq = 0;
    for (let i = 0; i < loopLen; i++) sumSq += target[i] * target[i];
    const rms = Math.sqrt(sumSq / loopLen) || 1;
    const scale = TARGET_RMS / rms;
    for (let i = 0; i < loopLen; i++) {
      target[i] = Math.max(-0.98, Math.min(0.98, target[i] * scale));
    }
  }

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.toneFilter = null;
      this.timerGain = null;
      this.buffers = {};
      this.activeVoice = null;
      this.isPlaying = false;
      this.currentSound = "brown";
      this.volume = 100;
      this.tone = 45;
      this.suspendTimer = null;
      this.keepAliveAudio = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          throw new Error("Web Audio API is not supported in this browser.");
        }
        this.ctx = new AudioCtx();

        this.toneFilter = this.ctx.createBiquadFilter();
        this.toneFilter.type = "lowpass";
        this.toneFilter.Q.value = 0.707;
        this.toneFilter.frequency.value = toneToCutoffHz(this.tone);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0;

        this.timerGain = this.ctx.createGain();
        this.timerGain.gain.value = 1;

        this.toneFilter.connect(this.masterGain);
        this.masterGain.connect(this.timerGain);
        this.timerGain.connect(this.ctx.destination);
      }

      if (!this.keepAliveAudio && typeof Audio !== "undefined") {
        // Helps Android Chrome keep Web Audio active on lock screen with Media Session
        const el = new Audio(createKeepAliveWavUrl());
        el.loop = true;
        el.preload = "auto";
        el.setAttribute("aria-hidden", "true");
        this.keepAliveAudio = el;
      }
      return this.ctx;
    }

    getBuffer(kind) {
      if (this.buffers[kind]) return this.buffers[kind];
      const ctx = this.ensureContext();
      const length = Math.floor(BUFFER_SECONDS * ctx.sampleRate);
      // Stereo decorrelated noise feels wider, gentler, and less fatiguing than mono
      const buf = ctx.createBuffer(2, length, ctx.sampleRate);
      fillChannel(buf.getChannelData(0), kind, ctx.sampleRate);
      fillChannel(buf.getChannelData(1), kind, ctx.sampleRate);
      this.buffers[kind] = buf;
      return buf;
    }

    createLoopSource(kind, offsetRatio) {
      const ctx = this.ctx;
      const buf = this.getBuffer(kind);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.start(0, (offsetRatio || Math.random()) * BUFFER_SECONDS);
      return src;
    }

    buildVoice(soundId) {
      const ctx = this.ctx;
      const out = ctx.createGain();
      out.gain.value = 0;
      const sources = [];
      const stoppables = [];

      const addFilter = (type, freq, Q, gainDb) => {
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        if (Q !== undefined) f.Q.value = Q;
        if (gainDb !== undefined) f.gain.value = gainDb;
        return f;
      };

      const addLfo = (freqHz, depth, param) => {
        const osc = ctx.createOscillator();
        const mod = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freqHz;
        mod.gain.value = depth;
        osc.connect(mod);
        mod.connect(param);
        osc.start();
        stoppables.push(osc);
      };

      if (soundId === "brown") {
        const src = this.createLoopSource("brown");
        const hp = addFilter("highpass", 36, 0.707);
        const lp = addFilter("lowpass", 1450, 0.707);
        const g = ctx.createGain();
        g.gain.value = 1.15;
        src.connect(hp).connect(lp).connect(g).connect(out);
        sources.push(src);
      } else if (soundId === "pink") {
        const src = this.createLoopSource("pink");
        const hp = addFilter("highpass", 45, 0.707);
        const g = ctx.createGain();
        g.gain.value = 0.92;
        src.connect(hp).connect(g).connect(out);
        sources.push(src);
      } else if (soundId === "white") {
        const src = this.createLoopSource("white");
        const hp = addFilter("highpass", 65, 0.707);
        const g = ctx.createGain();
        // Slight attenuation to balance ear sensitivity around 2–5 kHz
        g.gain.value = 0.62;
        src.connect(hp).connect(g).connect(out);
        sources.push(src);
      } else if (soundId === "fan") {
        // Warm low-pass pink air rush + gentle brown motor/cabinet bed
        const pinkSrc = this.createLoopSource("pink", 0.13);
        const pinkHp = addFilter("highpass", 55, 0.707);
        const pinkPeak = addFilter("peaking", 165, 1.2, 2.2);
        const pinkLp = addFilter("lowpass", 880, 0.707);
        const pinkGain = ctx.createGain();
        pinkGain.gain.value = 0.85;
        pinkSrc.connect(pinkHp).connect(pinkPeak).connect(pinkLp).connect(pinkGain).connect(out);
        addLfo(0.21, 55, pinkLp.frequency);

        const brownSrc = this.createLoopSource("brown", 0.57);
        const brownHp = addFilter("highpass", 42, 0.707);
        const brownLp = addFilter("lowpass", 180, 0.707);
        const brownGain = ctx.createGain();
        brownGain.gain.value = 0.48;
        brownSrc.connect(brownHp).connect(brownLp).connect(brownGain).connect(out);
        sources.push(pinkSrc, brownSrc);
      } else if (soundId === "rain") {
        // Smooth steady rainfall without clicky transients
        const pinkSrc = this.createLoopSource("pink", 0.21);
        const pinkHp = addFilter("highpass", 210, 0.707);
        const pinkLp = addFilter("lowpass", 3800, 0.707);
        const pinkGain = ctx.createGain();
        pinkGain.gain.value = 0.85;
        pinkSrc.connect(pinkHp).connect(pinkLp).connect(pinkGain).connect(out);

        const mistSrc = this.createLoopSource("white", 0.68);
        const mistBp = addFilter("bandpass", 2500, 0.65);
        const mistGain = ctx.createGain();
        mistGain.gain.value = 0.20;
        mistSrc.connect(mistBp).connect(mistGain).connect(out);
        addLfo(0.11, 320, mistBp.frequency);
        addLfo(0.27, 0.045, mistGain.gain);

        const roofSrc = this.createLoopSource("brown", 0.44);
        const roofHp = addFilter("highpass", 48, 0.707);
        const roofLp = addFilter("lowpass", 340, 0.707);
        const roofGain = ctx.createGain();
        roofGain.gain.value = 0.30;
        roofSrc.connect(roofHp).connect(roofLp).connect(roofGain).connect(out);
        sources.push(pinkSrc, mistSrc, roofSrc);
      } else {
        // Ocean: slow 10.5s swell over a continuous surf floor (never drops to silence)
        const surfSrc = this.createLoopSource("pink", 0.07);
        const surfHp = addFilter("highpass", 52, 0.707);
        const surfLp = addFilter("lowpass", 820, 0.707);
        const surfGain = ctx.createGain();
        surfGain.gain.value = 0.76;
        surfSrc.connect(surfHp).connect(surfLp).connect(surfGain).connect(out);
        addLfo(0.095, 360, surfLp.frequency);
        addLfo(0.095, 0.24, surfGain.gain);

        const deepSrc = this.createLoopSource("brown", 0.62);
        const deepHp = addFilter("highpass", 38, 0.707);
        const deepLp = addFilter("lowpass", 210, 0.707);
        const deepGain = ctx.createGain();
        deepGain.gain.value = 0.56;
        deepSrc.connect(deepHp).connect(deepLp).connect(deepGain).connect(out);
        sources.push(surfSrc, deepSrc);
      }

      out.connect(this.toneFilter);

      return {
        soundId,
        out,
        sources,
        stoppables,
        dispose() {
          for (const s of sources) {
            try { s.stop(); } catch (_) {}
            try { s.disconnect(); } catch (_) {}
          }
          for (const o of stoppables) {
            try { o.stop(); } catch (_) {}
            try { o.disconnect(); } catch (_) {}
          }
          try { out.disconnect(); } catch (_) {}
        },
      };
    }

    async play(soundId) {
      if (soundId) this.currentSound = soundId;
      clearTimeout(this.suspendTimer);

      const ctx = this.ensureContext();
      if (this.keepAliveAudio) {
        this.keepAliveAudio.play().catch(() => {});
      }
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const now = ctx.currentTime;
      this.timerGain.gain.cancelScheduledValues(now);
      this.timerGain.gain.setValueAtTime(1, now);

      if (!this.activeVoice || this.activeVoice.soundId !== this.currentSound) {
        const oldVoice = this.activeVoice;
        const nextVoice = this.buildVoice(this.currentSound);
        nextVoice.out.gain.setValueAtTime(0, now);
        nextVoice.out.gain.linearRampToValueAtTime(1, now + (oldVoice ? SWITCH_FADE_IN_S : 0.08));
        this.activeVoice = nextVoice;

        if (oldVoice) {
          oldVoice.out.gain.cancelScheduledValues(now);
          oldVoice.out.gain.setValueAtTime(oldVoice.out.gain.value, now);
          oldVoice.out.gain.linearRampToValueAtTime(0, now + SWITCH_FADE_OUT_S);
          setTimeout(() => oldVoice.dispose(), (SWITCH_FADE_OUT_S + 0.1) * 1000);
        }
      }

      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(volumeToGain(this.volume), now + FADE_IN_S);
      this.isPlaying = true;
    }

    setSound(soundId) {
      this.currentSound = soundId;
      if (!this.isPlaying || !this.ctx) return;

      const now = this.ctx.currentTime;
      if (this.activeVoice && this.activeVoice.soundId === soundId) return;

      const oldVoice = this.activeVoice;
      const nextVoice = this.buildVoice(soundId);
      nextVoice.out.gain.setValueAtTime(0, now);
      nextVoice.out.gain.linearRampToValueAtTime(1, now + SWITCH_FADE_IN_S);
      this.activeVoice = nextVoice;

      if (oldVoice) {
        oldVoice.out.gain.cancelScheduledValues(now);
        oldVoice.out.gain.setValueAtTime(oldVoice.out.gain.value, now);
        oldVoice.out.gain.linearRampToValueAtTime(0, now + SWITCH_FADE_OUT_S);
        setTimeout(() => oldVoice.dispose(), (SWITCH_FADE_OUT_S + 0.1) * 1000);
      }
    }

    pause(immediate) {
      if (!this.ctx || !this.isPlaying) {
        this.isPlaying = false;
        return;
      }

      const now = this.ctx.currentTime;
      const fade = immediate ? 0.08 : FADE_OUT_S;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + fade);
      this.isPlaying = false;

      if (this.keepAliveAudio) {
        this.keepAliveAudio.pause();
      }

      clearTimeout(this.suspendTimer);
      this.suspendTimer = setTimeout(() => {
        if (!this.isPlaying && this.ctx && this.ctx.state === "running") {
          this.ctx.suspend().catch(() => {});
        }
      }, (fade + 0.12) * 1000);
    }

    setVolume(volume) {
      this.volume = Math.max(0, Math.min(100, Number(volume) || 0));
      if (!this.ctx || !this.isPlaying) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(volumeToGain(this.volume), now, 0.035);
    }

    setTone(tone) {
      this.tone = Math.max(0, Math.min(100, Number(tone) || 0));
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.toneFilter.frequency.cancelScheduledValues(now);
      this.toneFilter.frequency.setTargetAtTime(toneToCutoffHz(this.tone), now, 0.03);
    }

    scheduleTimerFade(remainingSeconds, fadeSeconds) {
      if (!this.ctx || !this.timerGain) return;
      const now = this.ctx.currentTime;
      this.timerGain.gain.cancelScheduledValues(now);

      if (!remainingSeconds || remainingSeconds <= 0) {
        this.timerGain.gain.setValueAtTime(1, now);
        return;
      }

      const fade = Math.min(fadeSeconds, Math.max(1, remainingSeconds * 0.25));
      const fadeStart = now + Math.max(0, remainingSeconds - fade);
      const fadeEnd = now + remainingSeconds;

      this.timerGain.gain.setValueAtTime(1, now);
      if (fadeStart > now) {
        this.timerGain.gain.setValueAtTime(1, fadeStart);
      }
      this.timerGain.gain.linearRampToValueAtTime(0, fadeEnd);
    }

    cancelTimerFade() {
      if (!this.ctx || !this.timerGain) return;
      const now = this.ctx.currentTime;
      this.timerGain.gain.cancelScheduledValues(now);
      this.timerGain.gain.setTargetAtTime(1, now, 0.08);
    }
  }

  window.SoundEngine = SoundEngine;
  window.SOUND_LABELS = SOUND_LABELS;
})();
