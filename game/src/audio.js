// GLOWTIDE — all sound is synthesized with WebAudio, no audio files.
// A tiny synth: short blips for pickups, a low thud for hits, a rising
// arpeggio for wave clears, and a soft filtered drone under the game.

export function createAudio() {
  const state = { ctx: null, master: null, muted: false, drone: null };

  function ensure() {
    if (state.ctx) return state.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(ctx.destination);
    state.ctx = ctx;
    state.master = master;
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const ctx = ensure();
    if (!ctx || state.muted) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(state.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function startDrone() {
    const ctx = ensure();
    if (!ctx || state.drone) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 55;
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 82.5;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 220;
    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(state.master);
    osc.start();
    osc2.start();
    state.drone = { osc, osc2, gain };
  }

  return {
    unlock() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') void ctx.resume();
      startDrone();
    },
    pickup(combo) {
      const step = Math.min(combo, 8);
      tone(520 + step * 55, 0.12, 'sine', 0.5, 780 + step * 55);
    },
    pearl() {
      tone(880, 0.1, 'sine', 0.5, 1320);
      setTimeout(() => tone(1174, 0.16, 'sine', 0.45, 1760), 70);
    },
    nearMiss() {
      tone(300, 0.09, 'square', 0.16, 520);
    },
    dash() {
      tone(240, 0.14, 'sawtooth', 0.14, 90);
    },
    hit() {
      tone(140, 0.35, 'sawtooth', 0.5, 42);
      tone(70, 0.4, 'square', 0.3, 30);
    },
    waveClear() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'sine', 0.4), i * 85));
    },
    gameOver() {
      [392, 311, 233, 175].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.4), i * 160));
    },
    toggleMute() {
      state.muted = !state.muted;
      if (state.master) state.master.gain.value = state.muted ? 0 : 0.32;
      return state.muted;
    },
    get muted() {
      return state.muted;
    },
  };
}
