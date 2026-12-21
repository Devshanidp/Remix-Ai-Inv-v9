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

// ---- Hindu designs: a few quiet extras in gold ----

// Fine gold mandala that turns slowly behind the picture above the names.
export const MandalaHalo = ({ c }: { c: Palette }) => (
  <svg viewBox="-50 -50 100 100" className="art-halo" aria-hidden>
    <g fill="none" stroke={c.line} strokeWidth="0.5">
      <circle r="46" strokeDasharray="0.6 2.4" strokeLinecap="round" />
      <circle r="41" opacity=".6" />
      {range(16).map(i => (
        <path key={i} d="M0 -40 C 6 -32, 6 -26, 0 -20 C -6 -26, -6 -32, 0 -40 Z" transform={`rotate(${i * 22.5})`} opacity=".75" />
      ))}
      {range(32).map(i => <circle key={`d${i}`} cx="0" cy="-44" r="0.8" fill={c.line} stroke="none" transform={`rotate(${i * 11.25})`} />)}
    </g>
  </svg>
);

// A kolam line that draws itself along the bottom, then a gold light runs along it.
export const Kolam = ({ c }: { c: Palette }) => {
  const loops = range(7).map(i => {
    const x = 14 + i * 12;
    return `M${x - 6} 10 C ${x - 6} 2, ${x + 6} 2, ${x + 6} 10 C ${x + 6} 18, ${x - 6} 18, ${x - 6} 10`;
  }).join(' ');
  return (
    <svg viewBox="0 0 100 20" className="art-kolam" aria-hidden>
      <path d={loops} fill="none" stroke={c.line} strokeWidth="0.45" pathLength={100} className="art-kolam-line" />
      {range(7).map(i => <circle key={i} cx={14 + i * 12} cy="10" r="0.9" fill={c.line} className="art-kolam-dot" style={{ animationDelay: `${2.2 + i * 0.12}s` }} />)}
    </svg>
  );
};

// Marigold and jasmine petals, few and slow.
export const FestivePetals = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
    {range(9).map(i => {
      const dur = 14 + rnd(i + 71) * 8;
      return <span key={i} className="art-d art-d-petal art-d-festive" style={{
        left: `${4 + rnd(i + 81) * 90}%`,
        ['--c' as any]: ['#f39a1e', '#fbfaf2', '#e8742a'][i % 3], ['--s' as any]: 0.5 + rnd(i + 91) * 0.5, ['--x' as any]: `${(rnd(i + 61) - 0.5) * 30}cqw`,
        animationDuration: `${dur}s`, animationDelay: `${-rnd(i + 51) * dur}s`,
      }} />;
    })}
  </div>
);

// The same extras for Hindu designs drawn outside ArtCover: a halo at the top, petals and the kolam.
export const HinduExtras = ({ c, halo }: { c: Palette; halo?: boolean }) => (
  <>
    {halo && <div className="art-fx-halo"><MandalaHalo c={c} /></div>}
    <FestivePetals />
    <Kolam c={c} />
  </>
);
