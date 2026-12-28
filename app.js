(function () {
  "use strict";

  const STORAGE_KEY = "wn_state_v1";
  const DEFAULT_STATE = {
    sound: "brown",
    volume: 100,
    tone: 45,
    customMinutes: 45,
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw);
      return {
        sound: window.SOUND_LABELS[parsed.sound] ? parsed.sound : DEFAULT_STATE.sound,
        volume: clampInt(parsed.volume, 0, 100, DEFAULT_STATE.volume),
        tone: clampInt(parsed.tone, 0, 100, DEFAULT_STATE.tone),
        customMinutes: clampInt(parsed.customMinutes, 1, 720, DEFAULT_STATE.customMinutes),
      };
    } catch (_) {
      return { ...DEFAULT_STATE };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function clampInt(value, min, max, fallback) {
    const n = Math.round(Number(value));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function toneLabel(tone) {
    if (tone < 25) return "Very soft";
    if (tone < 50) return "Warm";
    if (tone < 75) return "Balanced";
    return "Bright";
  }

  function formatRemaining(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`;
  }

  const state = loadState();
  const engine = new window.SoundEngine();
  engine.currentSound = state.sound;
  engine.volume = state.volume;
  engine.tone = state.tone;

  // Sleep timer state: defaults to Off (plays forever) on every load
  let timerMinutes = 0;
  let timerEndAt = null;
  let timerTickId = null;
  let deferredInstallPrompt = null;

  // DOM refs
  const playBtn = document.getElementById("play-btn");
  const statusText = document.getElementById("status-text");
  const activeSoundLabel = document.getElementById("active-sound-label");
  const soundBtns = Array.from(document.querySelectorAll(".sound-btn"));
  const volumeSlider = document.getElementById("volume-slider");
  const volumeOutput = document.getElementById("volume-output");
  const toneSlider = document.getElementById("tone-slider");
  const toneOutput = document.getElementById("tone-output");
  const timerBtns = Array.from(document.querySelectorAll(".chip-btn[data-timer]"));
  const customToggle = document.getElementById("custom-timer-toggle");
  const customPanel = document.getElementById("custom-timer-panel");
  const customMinutesInput = document.getElementById("custom-minutes");
  const timerMinus = document.getElementById("timer-minus");
  const timerPlus = document.getElementById("timer-plus");
  const timerRemainingEl = document.getElementById("timer-remaining");
  const installBtn = document.getElementById("install-btn");

  function syncSliderVisual(slider) {
    slider.style.setProperty("--attr-min", slider.min || "0");
    slider.style.setProperty("--attr-max", slider.max || "100");
    slider.style.setProperty("--control-value", slider.value);
  }

  function updateMediaSession() {
    if (!("mediaSession" in navigator)) return;
    const label = window.SOUND_LABELS[state.sound] || "Noise";
    const fullTitle = ["brown", "pink", "white"].includes(state.sound) ? `${label} noise` : label;

    try {
      const icon192 = new URL("./icons/icon-192.png", window.location.href).href;
      const icon512 = new URL("./icons/icon-512.png", window.location.href).href;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: fullTitle,
        artist: "Quiet",
        album: "Background sound",
        artwork: [
          { src: icon192, sizes: "192x192", type: "image/png" },
          { src: icon512, sizes: "512x512", type: "image/png" },
        ],
      });
      navigator.mediaSession.playbackState = engine.isPlaying ? "playing" : "paused";
    } catch (_) {}
  }

  function registerMediaSessionHandlers() {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler("play", () => startPlayback());
      navigator.mediaSession.setActionHandler("pause", () => stopPlayback());
      navigator.mediaSession.setActionHandler("stop", () => stopPlayback());
    } catch (_) {}
  }

  engine.onExternalStateChange = () => {
    if (!engine.isPlaying) {
      clearTimerInterval();
      timerEndAt = null;
    } else if (timerMinutes > 0 && !timerEndAt) {
      applyTimerToEngine();
    }
    updateMediaSession();
    updateUI();
  };

  function updateUI() {
    const label = window.SOUND_LABELS[state.sound] || "Brown";
    playBtn.setAttribute("aria-pressed", String(engine.isPlaying));
    playBtn.setAttribute("aria-label", engine.isPlaying ? `Pause ${label}` : `Play ${label}`);
    activeSoundLabel.textContent = label;

    for (const btn of soundBtns) {
      btn.setAttribute("aria-pressed", String(btn.dataset.sound === state.sound));
    }

    volumeSlider.value = String(state.volume);
    volumeOutput.textContent = `${state.volume}%`;
    volumeSlider.setAttribute("aria-valuetext", `${state.volume}%`);
    syncSliderVisual(volumeSlider);

    const tLabel = toneLabel(state.tone);
    toneSlider.value = String(state.tone);
    toneOutput.textContent = tLabel;
    toneSlider.setAttribute("aria-valuetext", `${tLabel}, ${state.tone}%`);
    syncSliderVisual(toneSlider);

    updateTimerUI();
    updateStatus();
  }

  function updateStatus() {
    if (!engine.isPlaying) {
      statusText.textContent = "Ready";
      return;
    }
    if (timerEndAt) {
      const rem = timerEndAt - Date.now();
      statusText.textContent = rem > 0 ? `Playing · ${formatRemaining(rem)} left` : "Playing";
    } else {
      statusText.textContent = "Playing";
    }
  }

  function updateTimerUI() {
    const presetValues = ["0", "15", "30", "60"];
    const isPreset = presetValues.includes(String(timerMinutes));

    for (const btn of timerBtns) {
      if (btn.dataset.timer === "custom") {
        const activeCustom = timerMinutes > 0 && !isPreset;
        btn.setAttribute("aria-pressed", String(activeCustom));
        btn.textContent = activeCustom ? `${timerMinutes}m` : "Custom";
      } else {
        btn.setAttribute("aria-pressed", String(Number(btn.dataset.timer) === timerMinutes));
      }
    }

    if (timerMinutes === 0) {
      timerRemainingEl.textContent = "Forever";
    } else if (timerEndAt && engine.isPlaying) {
      timerRemainingEl.textContent = formatRemaining(timerEndAt - Date.now());
    } else {
      timerRemainingEl.textContent = `${timerMinutes} min`;
    }
  }

  function clearTimerInterval() {
    if (timerTickId !== null) {
      clearInterval(timerTickId);
      timerTickId = null;
    }
  }

  function scheduleTimerTick() {
    clearTimerInterval();
    if (!timerEndAt || !engine.isPlaying) return;
    const totalMs = Math.max(1000, timerMinutes * 60 * 1000);
    const fadeMs = Math.min(20000, Math.max(1000, totalMs * 0.25));

    timerTickId = setInterval(() => {
      const remaining = timerEndAt - Date.now();
      if (remaining <= 0) {
        completeSleepTimer();
      } else {
        if (remaining < fadeMs) {
          engine.setSleepFadeFactor(remaining / fadeMs);
        } else {
          engine.setSleepFadeFactor(1);
        }
        updateTimerUI();
        updateStatus();
      }
    }, 500);
  }

  function applyTimerToEngine() {
    if (!engine.isPlaying) return;
    if (timerMinutes > 0) {
      const seconds = timerMinutes * 60;
      timerEndAt = Date.now() + seconds * 1000;
      engine.setSleepFadeFactor(1);
      scheduleTimerTick();
    } else {
      timerEndAt = null;
      engine.setSleepFadeFactor(1);
      clearTimerInterval();
    }
  }

  function setTimerMinutes(mins) {
    timerMinutes = clampInt(mins, 0, 720, 0);
    if (timerMinutes > 0 && engine.isPlaying) {
      applyTimerToEngine();
    } else if (timerMinutes === 0) {
      timerEndAt = null;
      clearTimerInterval();
      engine.setSleepFadeFactor(1);
    } else {
      timerEndAt = null;
      clearTimerInterval();
    }
    updateTimerUI();
    updateStatus();
  }

  function completeSleepTimer() {
    clearTimerInterval();
    timerEndAt = null;
    timerMinutes = 0;
    engine.pause(true);
    updateMediaSession();
    updateUI();
  }

  async function startPlayback() {
    try {
      await engine.play(state.sound);
      if (timerMinutes > 0) {
        applyTimerToEngine();
      }
      updateMediaSession();
      updateUI();
    } catch (_) {
      statusText.textContent = "Audio unavailable in this browser";
    }
  }

  function stopPlayback() {
    clearTimerInterval();
    timerEndAt = null;
    engine.pause(false);
    updateMediaSession();
    updateUI();
  }

  // Event listeners
  playBtn.addEventListener("click", () => {
    if (engine.isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  });

  for (const btn of soundBtns) {
    btn.addEventListener("click", () => {
      const next = btn.dataset.sound;
      if (!window.SOUND_LABELS[next]) return;
      state.sound = next;
      saveState(state);
      engine.setSound(next);
      updateMediaSession();
      updateUI();
    });
  }

  volumeSlider.addEventListener("input", () => {
    state.volume = clampInt(volumeSlider.value, 0, 100, DEFAULT_STATE.volume);
    engine.setVolume(state.volume);
    volumeOutput.textContent = `${state.volume}%`;
    volumeSlider.setAttribute("aria-valuetext", `${state.volume}%`);
    syncSliderVisual(volumeSlider);
    saveState(state);
  });

  toneSlider.addEventListener("input", () => {
    state.tone = clampInt(toneSlider.value, 0, 100, DEFAULT_STATE.tone);
    engine.setTone(state.tone);
    const tLabel = toneLabel(state.tone);
    toneOutput.textContent = tLabel;
    toneSlider.setAttribute("aria-valuetext", `${tLabel}, ${state.tone}%`);
    syncSliderVisual(toneSlider);
    saveState(state);
  });

  for (const btn of timerBtns) {
    btn.addEventListener("click", () => {
      if (btn.dataset.timer === "custom") {
        const opening = customPanel.hidden;
        customPanel.hidden = !opening;
        customToggle.setAttribute("aria-expanded", String(opening));
        if (opening) {
          customMinutesInput.value = String(state.customMinutes);
          customMinutesInput.focus();
        }
        return;
      }
      customPanel.hidden = true;
      customToggle.setAttribute("aria-expanded", "false");
      setTimerMinutes(Number(btn.dataset.timer));
    });
  }

  timerMinus.addEventListener("click", () => {
    const val = clampInt(customMinutesInput.value, 1, 720, state.customMinutes);
    const step = val <= 10 ? 1 : 5;
    customMinutesInput.value = String(Math.max(1, val - step));
  });

  timerPlus.addEventListener("click", () => {
    const val = clampInt(customMinutesInput.value, 1, 720, state.customMinutes);
    const step = val < 10 ? 1 : 5;
    customMinutesInput.value = String(Math.min(720, val + step));
  });

  customPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const mins = clampInt(customMinutesInput.value, 1, 720, state.customMinutes);
    state.customMinutes = mins;
    saveState(state);
    customMinutesInput.value = String(mins);
    customPanel.hidden = true;
    customToggle.setAttribute("aria-expanded", "false");
    setTimerMinutes(mins);
  });

  // Resync UI immediately if Android wakes the page from background
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && timerEndAt && engine.isPlaying) {
      if (Date.now() >= timerEndAt) {
        completeSleepTimer();
      } else {
        updateTimerUI();
        updateStatus();
      }
    }
  });

  // Android Chrome install prompt
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installBtn.hidden = false;
  });

  installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch (_) {}
    deferredInstallPrompt = null;
    installBtn.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    installBtn.hidden = true;
  });

  // Register minimal offline service worker using relative path for GitHub Pages
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {});
    });
  }

  registerMediaSessionHandlers();
  updateUI();
  updateMediaSession();
  setTimeout(() => engine.prewarm(), 0);
})();
