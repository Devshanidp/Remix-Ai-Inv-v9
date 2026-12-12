import type { Frame, Motif, Palette } from './artTemplates';
import { range, rnd } from './frames';

// Movement for the full-size cover. Each frame has its own opening and its own drifting pieces,
// each motif its own idle movement (CSS in art.css; all of it is off for reduced-motion visitors).

type Opening = 'doors' | 'iris' | 'lift' | 'bloom';
const OPENING: Record<Frame, Opening> = {
  mughal: 'doors', temple: 'doors', gothic: 'doors', arch: 'doors', jali: 'doors',
  stars: 'iris', rays: 'iris', wreath: 'iris', balloons: 'iris', confetti: 'iris',
  deco: 'lift', band: 'lift', garland: 'lift', bunting: 'lift', hills: 'lift', clouds: 'lift',
  corners: 'bloom', sprigs: 'bloom', scallop: 'bloom', line: 'bloom', editorial: 'bloom', gingham: 'bloom',
};
export const openingClass = (f: Frame) => (OPENING[f] === 'iris' || OPENING[f] === 'bloom' ? `art-open-${OPENING[f]}` : '');

const MOVE: Partial<Record<Motif, string>> = {
  lantern: 'swing', bells: 'swing', key: 'swing',
  star8: 'spin', mandala: 'spin', sun: 'spin', marigold: 'spin',
  heart: 'beat', rings: 'beat', crown: 'beat',
  diya: 'glow', candle: 'glow', church: 'glow', mosque: 'glow', kalash: 'glow', cross: 'glow', om: 'glow', gopuram: 'glow',
};
export const motifClass = (m: Motif) => `art-m-${MOVE[m] || 'float'}`;

type Drift = 'petal' | 'leaf' | 'twinkle' | 'dust' | 'confetti' | 'balloon' | 'bokeh';
const DRIFT: Record<Frame, Drift> = {
  corners: 'petal', wreath: 'petal', garland: 'petal', scallop: 'petal',
  sprigs: 'leaf', hills: 'leaf',
  stars: 'twinkle', clouds: 'twinkle',
  mughal: 'dust', temple: 'dust', jali: 'dust', deco: 'dust', band: 'dust', gothic: 'dust',
  rays: 'bokeh', arch: 'bokeh', line: 'bokeh', editorial: 'bokeh',
  confetti: 'confetti', bunting: 'confetti', gingham: 'confetti', balloons: 'balloon',
};
const COUNT: Record<Drift, number> = { petal: 14, leaf: 12, twinkle: 26, dust: 22, confetti: 22, balloon: 9, bokeh: 12 };

// The drifting pieces alone. h = height of the page in % of its width (the cover is 170).
export const Drifts = ({ frame, c, h = 170 }: { frame: Frame; c: Palette; h?: number }) => {
  const kind = DRIFT[frame];
  const colors = kind === 'petal' ? [c.a, c.b] : kind === 'leaf' ? [c.leaf] : kind === 'confetti' || kind === 'balloon' ? [c.a, c.b, c.leaf, c.line] : [c.line];
  const still = kind === 'twinkle' || kind === 'bokeh';
  const base = { petal: 10, leaf: 12, twinkle: 2.4, dust: 9, confetti: 7, balloon: 13, bokeh: 6 }[kind] * (still ? 1 : Math.max(0.6, h / 170));
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {range(COUNT[kind]).map(i => {
        const dur = base * (0.8 + rnd(i + 3) * 0.7);
        return <span key={i} className={`art-d art-d-${kind}`} style={{
          left: `${2 + rnd(i + 50) * 94}%`, ...(still ? { top: `${3 + rnd(i + 20) * 92}%` } : {}),
          ['--c' as any]: colors[i % colors.length], ['--s' as any]: 0.6 + rnd(i + 9) * 0.8, ['--x' as any]: `${(rnd(i + 30) - 0.5) * 26}cqw`,
          animationDuration: `${dur}s`, animationDelay: `${-rnd(i + 6) * dur}s`,
        }} />;
      })}
    </div>
  );
};

export const CoverMotion = ({ frame, c }: { frame: Frame; c: Palette }) => {
  const open = OPENING[frame];
  return (
    <>
      <Drifts frame={frame} c={c} />
      {open === 'doors' && ['left', 'right'].map(s => (
        <div key={s} className={`art-door art-door-${s}`} style={{ background: `linear-gradient(90deg, ${c.b}, ${c.bg2})`, ['--l' as any]: c.line }} aria-hidden />
      ))}
      {open === 'lift' && <div className="art-veil" style={{ background: `linear-gradient(180deg, ${c.bg2}, ${c.b})`, ['--l' as any]: c.line }} aria-hidden />}
    </>
  );
};
