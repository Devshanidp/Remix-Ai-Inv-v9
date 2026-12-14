// The palace doors' sound, made in the browser: a small brass latch, then a warm rising chord.
let ctx: AudioContext | null = null;

const tone = (c: AudioContext, type: OscillatorType, freq: number, at: number, rise: number, peak: number, length: number, slideTo?: number) => {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + length);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + rise);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  o.connect(g); g.connect(c.destination);
  o.start(at); o.stop(at + length + 0.02);
};

// Call it inside a tap, or browsers keep it silent.
export const playPalaceChime = () => {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    ctx ??= new Ctx();
    if (ctx.state === 'suspended') void ctx.resume();
    const c = ctx, now = c.currentTime + 0.02;
    tone(c, 'triangle', 340, now, 0.004, 0.08, 0.1, 110);
    [293.66, 369.99, 440, 554.37, 659.25, 880].forEach((f, i) => {
      const at = now + 0.08 + i * 0.11, length = 2.8 - i * 0.18;
      tone(c, 'sine', f, at, 0.05, 0.075 / (1 + i * 0.12), length);
      tone(c, 'triangle', f * 2, at, 0.03, 0.015, length * 0.55);
    });
  } catch { /* the doors open silently */ }
};
