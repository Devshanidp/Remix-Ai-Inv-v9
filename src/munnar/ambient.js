// A quiet, slow pad with soft bells, made in the browser. Used when the invitation has no song of its own.
const CHORDS = [[146.83, 220, 293.66, 369.99], [123.47, 185, 246.94, 369.99], [98, 196, 246.94, 293.66], [110, 220, 277.18, 329.63]];
const BELLS = [587.33, 659.25, 739.99, 880, 987.77];

export const createAmbient = () => {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const out = ctx.createGain(), soft = ctx.createBiquadFilter(), echo = ctx.createDelay(2), back = ctx.createGain();
  out.gain.value = 0.16; soft.type = 'lowpass'; soft.frequency.value = 900; echo.delayTime.value = 0.55; back.gain.value = 0.38;
  soft.connect(out); echo.connect(back); back.connect(echo); echo.connect(out); out.connect(ctx.destination);

  const note = (f, at, rise, hold, level, type, to) => {
    const o = ctx.createOscillator(), v = ctx.createGain();
    o.type = type; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 8;
    v.gain.setValueAtTime(0.0001, at); v.gain.linearRampToValueAtTime(level, at + rise); v.gain.exponentialRampToValueAtTime(0.0001, at + rise + hold);
    o.connect(v); v.connect(to); o.start(at); o.stop(at + rise + hold + 0.1);
  };
  let step = 0, timer;
  const bar = () => {
    const t = ctx.currentTime + 0.05;
    CHORDS[step++ % CHORDS.length].forEach(f => note(f, t, 2.6, 7, 0.22, 'triangle', soft));
    for (let i = 0; i < 3; i++) {
      const at = t + 0.8 + i * 2 + Math.random(), f = BELLS[Math.floor(Math.random() * BELLS.length)];
      note(f, at, 0.02, 2.6, 0.1, 'sine', out); note(f, at, 0.02, 1.6, 0.06, 'sine', echo);
    }
  };
  return {
    play: async () => { await ctx.resume(); if (!timer) { bar(); timer = setInterval(bar, 7000); } },
    pause: () => { clearInterval(timer); timer = undefined; ctx.suspend().catch(() => {}); },
    close: () => { clearInterval(timer); ctx.close().catch(() => {}); },
  };
};
