import React, { useEffect, useId, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import type { InviteTemplate } from '../templates';
import { PALETTES, type Frame, type Motif, type Palette, type PaletteName } from './artTemplates';
import { FrameArt, range, rad } from './frames';
import { Drifts, motifClass } from './motion';
import { MotifArt } from './motifs';
import './art.css';

// The pages after the cover. Each one repeats the cover's frame, paper, lettering colours, little
// picture and drifting pieces, stretched to the height of what is written on it.

export interface Art { frame: Frame; motif: Motif; colors: Palette }

// Photo and card covers have no drawn frame of their own: the frame, picture and palette that suit them.
const PHOTO_ART: Record<string, [Frame, Motif, PaletteName]> = {
  'cloud-nikah': ['clouds', 'crescent', 'sky'],
  'white-rose-nikah': ['clouds', 'rose', 'sky'],
  'emerald-munnar': ['sprigs', 'crescent', 'sage'],
  'royal-palace': ['mughal', 'lotus', 'ivory'],
  'royal-velvet': ['deco', 'crown', 'maroon'],
  'silk-organza': ['sprigs', 'rose', 'ivory'],
  'floral-curtain': ['corners', 'rose', 'blush'],
  'lavender-curtain': ['corners', 'rose', 'lilac'],
  'royal-noir': ['deco', 'crescent', 'noir'],
  'maharaja-gold': ['temple', 'elephant', 'maroon'],
  'midnight-veil': ['line', 'rings', 'noir'],
  'golden-hour': ['arch', 'sun', 'terra'],
  'forever-always': ['corners', 'rings', 'lilac'],
  'sunshine-saree': ['garland', 'marigold', 'marigold'],
  'rose-garden': ['corners', 'rose', 'peach'],
  'mountain-vows': ['line', 'rings', 'dusty'],
  'blush-classic': ['scallop', 'heart', 'blush'],
  'sage-garden': ['sprigs', 'sprig', 'sage'],
  'confetti-joy': ['confetti', 'glasses', 'sky'],
  'mr-mrs': ['sprigs', 'rings', 'cocoa'],
  'pure-white': ['line', 'rings', 'mono'],
  'simple-rings': ['line', 'rings', 'cocoa'],
  bouquet: ['corners', 'rose', 'blush'],
};
// Black and white instead of black and gold.
const SILVER: Partial<Palette> = { line: '#c9c9cf', a: '#c9c9cf', b: '#2a2a2e', ink: '#f4f4f5', bg: '#19191b', bg2: '#0e0e10' };

export const artOf = (t: InviteTemplate): Art => {
  if (t.art) return t.art;
  const [frame, motif, palette] = PHOTO_ART[t.id] || ['line', 'heart', 'ivory'];
  return { frame, motif, colors: { ...PALETTES[palette], accent: t.accent, deep: t.accentDark, soft: t.accentSoft, ...(t.id === 'midnight-veil' ? SILVER : {}),
    ...(t.hero === 'card' && t.scene ? { bg: t.scene.from, bg2: t.scene.to, a: t.scene.rose, b: t.scene.petal, ink: t.accentDark } : {}) } };
};

export const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 110;
};

// Colours for everything inside .art-theme (see art.css). On dark paper the ornament colour does the accent's job.
export const themeVars = ({ colors: c }: Art): React.CSSProperties => {
  const dark = isDark(c.bg);
  return {
    ['--ink' as any]: c.ink, ['--line' as any]: c.line, ['--paper' as any]: c.bg, ['--paper2' as any]: c.bg2,
    ['--card' as any]: dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.62)',
    ['--on-accent' as any]: dark ? c.bg2 : '#fff',
    ...(dark ? { ['--accent' as any]: c.line, ['--accent-dark' as any]: c.ink, ['--accent-soft' as any]: `${c.line}40` } : {}),
  };
};

// How a frame stretches: top piece 0..t, bottom piece b..170, and between them the strip starting at t
// repeated every p (drawing units; 0 = that frame has nothing at the sides). `pad` is the room kept clear for writing: top, sides, bottom.
type Cut = { t: number; b: number; p: number; pad: [number, number, number]; solid?: boolean };
const CUT: Record<Frame, Cut> = {
  line: { t: 20, b: 150, p: 10, pad: [15, 11, 16] },
  deco: { t: 24, b: 146, p: 10, pad: [24, 13, 25] },
  arch: { t: 60, b: 160, p: 10, pad: [22, 17, 14], solid: true },
  mughal: { t: 70, b: 150, p: 10, pad: [25, 18, 22], solid: true },
  temple: { t: 50, b: 154, p: 8, pad: [25, 18, 18], solid: true },
  gothic: { t: 74, b: 158, p: 24, pad: [25, 17, 18], solid: true },
  corners: { t: 66, b: 104, p: 10, pad: [30, 12, 34] },
  wreath: { t: 66, b: 104, p: 10, pad: [30, 12, 34] },
  garland: { t: 64, b: 150, p: 10, pad: [40, 10, 16] },
  sprigs: { t: 85, b: 85, p: 0, pad: [24, 14, 26] },
  scallop: { t: 21, b: 149, p: 8, pad: [21, 17, 22], solid: true },
  jali: { t: 20, b: 150, p: 10, pad: [20, 16, 21], solid: true },
  band: { t: 24, b: 146, p: 0, pad: [30, 9, 32] },
  editorial: { t: 20, b: 146, p: 0, pad: [26, 10, 28] },
  bunting: { t: 45, b: 145, p: 0, pad: [34, 9, 28] },
  balloons: { t: 60, b: 120, p: 0, pad: [24, 13, 30] },
  confetti: { t: 42, b: 134, p: 0, pad: [20, 9, 24] },
  stars: { t: 25, b: 148, p: 30, pad: [22, 10, 24] },
  clouds: { t: 50, b: 130, p: 0, pad: [20, 10, 36] },
  gingham: { t: 16, b: 152, p: 8, pad: [18, 15, 19], solid: true },
  rays: { t: 20, b: 150, p: 10, pad: [13, 11, 16] },
  hills: { t: 40, b: 112, p: 0, pad: [18, 10, 62] },
};

const PageFrame = ({ frame, c, h }: { frame: Frame; c: Palette; h: number }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (frame === 'rays') {
    const r = h + 60;
    return (
      <svg viewBox={`0 0 100 ${h}`} className="absolute inset-0 w-full h-full" aria-hidden>
        <g className="art-page-rays">{range(36).map(i => { const a = rad(i * 10), b = rad(i * 10 + 5); return <path key={i} d={`M50 24 L${50 + Math.cos(a) * r} ${24 + Math.sin(a) * r} L${50 + Math.cos(b) * r} ${24 + Math.sin(b) * r}Z`} fill={c.b} opacity="0.32" />; })}</g>
        <circle cx="50" cy="24" r="13" fill={c.bg} stroke={c.line} strokeWidth="0.4" />
        <rect x="5" y="5" width="90" height={h - 10} fill="none" stroke={c.line} strokeWidth="0.45" />
      </svg>
    );
  }
  // An oval wreath cannot stretch; its roses go to the corners instead.
  const f: Frame = frame === 'wreath' ? 'corners' : frame;
  const { t, b, p } = CUT[frame];
  const foot = h - (170 - b);               // where the bottom piece starts
  const gap = p ? Math.max(0, foot - t) : 0;
  const tile = gap ? gap / Math.max(1, Math.round(gap / p)) : p; // whole repeats, very slightly stretched
  const art = (k: string) => <FrameArt frame={f} c={c} id={id + k} />;
  return (
    <svg viewBox={`0 0 100 ${h}`} className="absolute inset-0 w-full h-full" aria-hidden>
      <defs>
        <clipPath id={`t${id}`}><rect width="100" height={t} /></clipPath>
        <clipPath id={`b${id}`}><rect y={b} width="100" height={170 - b} /></clipPath>
        {gap > 0 && (
          <pattern id={`m${id}`} width="100" height={tile} y={t} patternUnits="userSpaceOnUse">
            <g transform={`scale(1 ${tile / p}) translate(0 ${-t})`}>{art('m')}</g>
          </pattern>
        )}
      </defs>
      {gap > 0 && <rect y={t - 0.05} width="100" height={gap + 0.1} fill={`url(#m${id})`} />}
      <g clipPath={`url(#t${id})`}>{art('t')}</g>
      <g transform={`translate(0 ${foot - b})`}><g clipPath={`url(#b${id})`}>{art('b')}</g></g>
    </svg>
  );
};

export const ArtPage = ({ art, children }: { art: Art; children: React.ReactNode }) => {
  const { frame, motif, colors: c } = art;
  const ref = useRef<HTMLElement>(null);
  const [h, setH] = useState(170);
  const seen = useInView(ref, { once: true, amount: 0.1 });
  const near = useInView(ref, { margin: '100px' });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { if (el.clientWidth) setH((el.clientHeight / el.clientWidth) * 100); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { t, b, pad, solid } = CUT[frame];
  return (
    <section ref={ref} className={`art-page ${near ? 'art-live' : ''} ${seen ? 'art-seen' : ''}`}
      style={{ background: `linear-gradient(180deg, ${c.bg}, ${c.bg2})`, ['--fall' as any]: `${h + 12}cqw` }}>
      <div className="art-page-frame"><PageFrame frame={frame} c={c} h={h} /></div>
      {near && <Drifts frame={frame} c={c} h={h} />}
      <div className="relative flex flex-col justify-center" style={{ padding: pad.map(x => `${x}cqw`).join(' '), minHeight: solid ? `${t + 170 - b}cqw` : undefined }}>
        {motif !== 'none' && motif !== 'monogram' && (
          <svg viewBox="-16 -16 32 32" style={frame === 'rays' ? { marginBottom: '9cqw' } : undefined} className={`art-page-motif ${near ? motifClass(motif) : ''}`} aria-hidden><MotifArt motif={motif} c={c} initials={[]} /></svg>
        )}
        {children}
      </div>
    </section>
  );
};
