import React from 'react';
import type { Frame, Palette } from './artTemplates';

// Everything is drawn in a 100 x 170 box.
export const W = 100, H = 170;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const rad = (d: number) => (d * Math.PI) / 180;
// Fixed "random" so a design looks the same every time.
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// ---------- small pieces ----------
export const Leaf = ({ x, y, rot, len, fill }: { x: number; y: number; rot: number; len: number; fill: string }) => (
  <path d={`M0 0 Q${len * 0.5} ${-len * 0.32} ${len} 0 Q${len * 0.5} ${len * 0.32} 0 0Z`} fill={fill} transform={`translate(${x} ${y}) rotate(${rot})`} />
);

export const Rose = ({ x, y, r, c, alt }: { x: number; y: number; r: number; c: Palette; alt?: boolean }) => {
  const outer = alt ? c.b : c.a, inner = alt ? c.a : c.b;
  return (
    <g transform={`translate(${x} ${y}) rotate(${(x * 13 + y * 7) % 360})`}>
      {range(6).map(i => <circle key={i} cx={Math.cos(rad(i * 60)) * r * 0.5} cy={Math.sin(rad(i * 60)) * r * 0.5} r={r * 0.56} fill={outer} />)}
      <circle r={r * 0.62} fill={inner} opacity="0.75" />
      <g fill="none" stroke={outer} strokeWidth={r * 0.11} strokeLinecap="round">
        <path d={`M${-r * 0.4} 0 A${r * 0.4} ${r * 0.4} 0 0 1 ${r * 0.3} ${-r * 0.26}`} />
        <path d={`M${r * 0.4} ${r * 0.06} A${r * 0.4} ${r * 0.4} 0 0 1 ${-r * 0.24} ${r * 0.32}`} />
        <circle r={r * 0.15} />
      </g>
    </g>
  );
};

export const Marigold = ({ x, y, r, color, core }: { x: number; y: number; r: number; color: string; core: string }) => (
  <g transform={`translate(${x} ${y})`}>
    {range(10).map(i => <circle key={i} cx={Math.cos(rad(i * 36)) * r * 0.72} cy={Math.sin(rad(i * 36)) * r * 0.72} r={r * 0.32} fill={color} />)}
    <circle r={r * 0.76} fill={color} />
    {range(7).map(i => <circle key={i} cx={Math.cos(rad(i * 51)) * r * 0.38} cy={Math.sin(rad(i * 51)) * r * 0.38} r={r * 0.23} fill={core} opacity="0.65" />)}
    <circle r={r * 0.2} fill={core} />
  </g>
);

const Branch = ({ x, y, rot, len, c, flip = 1 }: { x: number; y: number; rot: number; len: number; c: Palette; flip?: 1 | -1 }) => {
  const n = Math.max(4, Math.round(len / 4.2));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1 ${flip})`}>
      <path d={`M0 0 Q${len * 0.5} ${-len * 0.14} ${len} 0`} fill="none" stroke={c.leaf} strokeWidth="0.45" />
      {range(n).map(i => {
        const t = (i + 0.8) / (n + 0.4), ly = -len * 0.28 * t * (1 - t), l = 6.4 * (1 - t * 0.45);
        return <React.Fragment key={i}>
          <Leaf x={len * t} y={ly} rot={-46} len={l} fill={c.leaf} />
          <g opacity="0.72"><Leaf x={len * t} y={ly} rot={40} len={l} fill={c.leaf} /></g>
        </React.Fragment>;
      })}
      <Leaf x={len} y={0} rot={0} len={4} fill={c.leaf} />
    </g>
  );
};

export const starPath = (r: number, inner: number, n: number) =>
  range(n * 2).map(i => { const q = i % 2 ? r * inner : r, a = rad((i * 180) / n - 90); return `${i ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(2)} ${(Math.sin(a) * q).toFixed(2)}`; }).join('') + 'Z';
export const Star = ({ x, y, r, n = 4, inner = 0.3, fill, o = 1 }: { x: number; y: number; r: number; n?: number; inner?: number; fill: string; o?: number }) =>
  <path d={starPath(r, inner, n)} transform={`translate(${x} ${y})`} fill={fill} opacity={o} />;

const Cloud = ({ x, y, s, fill, o = 1 }: { x: number; y: number; s: number; fill: string; o?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity={o}>
    <circle cx="-9" cy="0" r="6" /><circle cx="-1" cy="-4" r="8" /><circle cx="9" cy="-1" r="6.5" /><rect x="-15" y="-1" width="30.5" height="7" rx="3.5" />
  </g>
);

const Cluster = ({ c }: { c: Palette }) => (
  <g>
    <Branch x={14} y={10} rot={4} len={44} c={c} />
    <Branch x={10} y={14} rot={86} len={46} c={c} flip={-1} />
    <Branch x={14} y={14} rot={42} len={22} c={c} />
    <Rose x={12} y={11} r={10.5} c={c} />
    <Rose x={29} y={8} r={7} c={c} alt />
    <Rose x={8} y={29} r={7.4} c={c} alt />
    <Rose x={25} y={20} r={4.8} c={c} />
    <Rose x={42} y={6} r={4} c={c} />
    <Rose x={6} y={43} r={4.2} c={c} />
    {[[36, 14], [18, 30], [50, 9], [10, 53], [33, 19]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1" fill={c.line} />)}
  </g>
);

export const Balloon = ({ x, y, r, fill, line }: { x: number; y: number; r: number; fill: string; line: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 ${r * 1.3} q${r * 0.5} ${r} 0 ${r * 1.9} t0 ${r * 1.5}`} fill="none" stroke={line} strokeWidth="0.35" opacity="0.7" />
    <path d={`M${-r * 0.18} ${r * 1.36} L0 ${r * 1.12} L${r * 0.18} ${r * 1.36}Z`} fill={fill} />
    <ellipse rx={r} ry={r * 1.2} fill={fill} />
    <ellipse cx={-r * 0.36} cy={-r * 0.5} rx={r * 0.17} ry={r * 0.32} fill="#fff" opacity="0.55" transform={`rotate(24 ${-r * 0.36} ${-r * 0.5})`} />
  </g>
);

export const House = ({ c, s = 1, x = 0, y = 0 }: { c: Palette; s?: number; x?: number; y?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="5" y="-9" width="3" height="7" fill={c.line} />
    <rect x="-8.5" y="-1" width="17" height="11" fill={c.b} stroke={c.line} strokeWidth="0.5" />
    <path d="M-11 -0.5 L0 -10 L11 -0.5Z" fill={c.a} stroke={c.line} strokeWidth="0.5" strokeLinejoin="round" />
    <path d="M-2.2 10 V4.4 a2.2 2.2 0 0 1 4.4 0 V10Z" fill={c.ink} />
    <rect x="-6.6" y="2" width="3" height="3.4" fill="#fffbe9" stroke={c.line} strokeWidth="0.35" />
    <rect x="3.8" y="2" width="3" height="3.4" fill="#fffbe9" stroke={c.line} strokeWidth="0.35" />
  </g>
);

// ---------- frames ----------
const MUGHAL = 'M12 158 V64 C12 56 15 54 15 49 C15 42 22 41 24 36 C26 29 34 30 38 24 C42 19 48 18 50 10 C52 18 58 19 62 24 C66 30 74 29 76 36 C78 41 85 42 85 49 C85 54 88 56 88 64 V158 Z';
const GOTHIC = 'M12 160 V66 C12 38 30 18 50 7 C70 18 88 38 88 66 V160 Z';
const OUTER = `M0 0 H${W} V${H} H0Z`;

export const FrameArt = ({ frame, c, id }: { frame: Frame; c: Palette; id: string }) => {
  const line = { fill: 'none', stroke: c.line };
  const four = [c.a, c.b, c.leaf, c.line];
  switch (frame) {
    case 'line':
      return <g {...line}><rect x="5" y="5" width="90" height="160" strokeWidth="0.45" /><rect x="6.8" y="6.8" width="86.4" height="156.4" strokeWidth="0.2" /></g>;
    case 'deco':
      return <g {...line} strokeWidth="0.5">
        <path d="M16 5 H84 V10 H90 V16 H95 V154 H90 V160 H84 V165 H16 V160 H10 V154 H5 V16 H10 V10 H16Z" />
        <path d="M19 8 H81 V13 H87 V19 H92 V151 H87 V157 H81 V162 H19 V157 H13 V151 H8 V19 H13 V13 H19Z" strokeWidth="0.22" />
        {[0, 180].map(r => <g key={r} transform={`rotate(${r} 50 85)`}>
          {range(9).map(i => { const a = rad(200 + i * 17.5); return <line key={i} x1={50 + Math.cos(a) * 3} y1={8 - Math.sin(a) * 3} x2={50 + Math.cos(a) * 11} y2={8 - Math.sin(a) * 11} strokeWidth="0.4" />; })}
          <path d="M39 8 A11 11 0 0 0 61 8" /><path d="M47 8 A3 3 0 0 0 53 8" fill={c.line} />
        </g>)}
      </g>;
    case 'arch':
      return <g>
        <path d="M10 170 V52 A40 40 0 0 1 90 52 V170Z" fill={c.b} opacity="0.42" />
        <path d="M10 170 V52 A40 40 0 0 1 90 52 V170" {...line} strokeWidth="0.55" />
        <path d="M13 170 V52 A37 37 0 0 1 87 52 V170" {...line} strokeWidth="0.22" />
      </g>;
    case 'mughal':
      return <g>
        <defs><pattern id={`mp${id}`} width="10" height="10" patternUnits="userSpaceOnUse"><path d="M5 1.6 L6 4 L8.4 5 L6 6 L5 8.4 L4 6 L1.6 5 L4 4Z" fill={c.line} opacity="0.4" /></pattern></defs>
        {[c.a === c.line ? c.b : c.a, `url(#mp${id})`].map((f, i) => <path key={i} d={`${OUTER} ${MUGHAL}`} fillRule="evenodd" fill={f} />)}
        <path d={MUGHAL} {...line} strokeWidth="0.9" />
        <path d={MUGHAL} {...line} strokeWidth="0.35" transform="translate(50 85) scale(0.945 0.96) translate(-50 -85)" />
        <rect x="3" y="3" width="94" height="164" {...line} strokeWidth="0.4" />
        {[[12, 15], [88, 15]].map(([x, y]) => <Marigold key={x} x={x} y={y} r={5} color={c.line} core={c.bg} />)}
      </g>;
    case 'temple':
      return <g>
        {[0, 1].map(s => <g key={s} transform={s ? 'translate(100 0) scale(-1 1)' : undefined}>
          <rect x="5" y="44" width="8" height="112" fill={c.b} stroke={c.line} strokeWidth="0.4" />
          {range(13).map(i => <path key={i} d={`M5 ${50 + i * 8} l4 4 l4 -4`} {...line} strokeWidth="0.35" />)}
          <path d="M3 44 h12 l-2 -5 h-8Z M3 156 h12 v5 h-12Z M2 161 h14 v4 h-14Z" fill={c.line} />
          <path d="M9 39 C9 24 24 26 28 19 C34 23 40 14 50 13" {...line} strokeWidth="0.9" />
          <path d="M13 39 C14 29 27 30 30 23 C36 27 42 18 50 17" {...line} strokeWidth="0.35" />
          {range(4).map(i => <g key={i}><line x1={19 + i * 8} x2={19 + i * 8} y1={29 - i * 3.4} y2={35 - i * 3} {...line} strokeWidth="0.3" /><circle cx={19 + i * 8} cy={36 - i * 3} r="1.3" fill={c.a} /></g>)}
        </g>)}
        <path d="M50 3 C54 7 53 10 50 14 C47 10 46 7 50 3Z" fill={c.line} />
        <rect x="2" y="2" width="96" height="166" {...line} strokeWidth="0.4" />
      </g>;
    case 'gothic':
      return <g>
        <path d={`${OUTER} ${GOTHIC}`} fillRule="evenodd" fill={c.b} opacity="0.75" />
        <clipPath id={`gc${id}`}><path d={`${OUTER} ${GOTHIC}`} clipRule="evenodd" /></clipPath>
        <g clipPath={`url(#gc${id})`} stroke={c.bg} strokeWidth="0.7">
          {range(17).map(i => { const a = rad(180 + i * 11.25); return <path key={i} d={`M50 62 L${50 + Math.cos(a) * 100} ${62 + Math.sin(a) * 100} L${50 + Math.cos(a + 0.196) * 100} ${62 + Math.sin(a + 0.196) * 100}Z`} fill={four[i % 4]} opacity="0.6" />; })}
          {range(9).map(i => <g key={i} opacity="0.6"><rect x="0" y={62 + i * 12} width="12" height="12" fill={four[(i + 2) % 4]} /><rect x="88" y={62 + i * 12} width="12" height="12" fill={four[(i + 3) % 4]} /></g>)}
        </g>
        <path d={GOTHIC} {...line} strokeWidth="1" /><path d={GOTHIC} {...line} strokeWidth="0.3" transform="translate(50 85) scale(0.94 0.955) translate(-50 -85)" />
      </g>;
    case 'corners':
      return <g><rect x="6" y="6" width="88" height="158" {...line} strokeWidth="0.4" /><Cluster c={c} /><g transform="rotate(180 50 85)"><Cluster c={c} /></g></g>;
    case 'wreath':
      return <g>
        <ellipse cx="50" cy="85" rx="41" ry="74" {...line} strokeWidth="0.4" />
        {range(60).map(i => { const a = rad(i * 6), x = 50 + Math.cos(a) * 41, y = 85 + Math.sin(a) * 74; return <g key={i} opacity={i % 2 ? 0.7 : 1}><Leaf x={x} y={y} rot={i * 6 + (i % 2 ? 55 : 125)} len={7 + rnd(i) * 2.5} fill={c.leaf} /></g>; })}
        {range(26).map(i => { const a = rad(i * 13.85 + 4), big = i % 3 === 0; return <Rose key={i} x={50 + Math.cos(a) * 41.5} y={85 + Math.sin(a) * 75} r={big ? 5.6 : 3 + rnd(i + 5)} c={c} alt={i % 2 === 0} />; })}
        {range(30).map(i => { const a = rad(i * 12 + 8); return <circle key={i} cx={50 + Math.cos(a) * (36 + rnd(i) * 3)} cy={85 + Math.sin(a) * (69 + rnd(i + 2) * 3)} r="0.75" fill={c.line} />; })}
      </g>;
    case 'garland':
      return <g>
        <rect x="4" y="4" width="92" height="162" {...line} strokeWidth="0.4" />
        {[9, 6, 4, 3, 2, 3, 4, 6, 9].map((n, i) => { const x = 6 + i * 11; return <g key={i}>
          {range(n).map(k => <Marigold key={k} x={x} y={8 + k * 5} r={2.8} color={k % 2 ? c.b : c.a} core={k % 2 ? c.a : c.b} />)}
          <Leaf x={x} y={8 + n * 5 - 2} rot={90} len={7} fill={c.leaf} />
        </g>; })}
        {range(17).map(i => <Marigold key={i} x={2 + i * 6} y={4} r={3.5} color={i % 2 ? c.a : c.b} core={i % 2 ? c.b : c.a} />)}
        {range(17).map(i => <Marigold key={i} x={2 + i * 6} y={167} r={3.4} color={i % 2 ? c.b : c.a} core={c.line} />)}
      </g>;
    case 'sprigs':
      return <g>
        {[0, 1].map(s => <g key={s} transform={s ? 'rotate(180 50 85)' : undefined}>
          <Branch x={5} y={78} rot={-84} len={70} c={c} /><Branch x={3} y={30} rot={-38} len={30} c={c} flip={-1} />
          <Branch x={12} y={6} rot={10} len={48} c={c} /><Branch x={8} y={12} rot={42} len={20} c={c} />
          {[[14, 14], [22, 9], [8, 26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.1 - i * 0.3} fill={c.a} stroke={c.line} strokeWidth="0.25" />)}
        </g>)}
      </g>;
    case 'scallop':
      return <g>
        <rect width={W} height={H} fill={c.a} opacity="0.55" />
        <g fill={c.bg}>
          <rect x="9" y="9" width="82" height="152" />
          {range(11).map(i => <React.Fragment key={i}><circle cx={9 + i * 8.2} cy="9" r="4.1" /><circle cx={9 + i * 8.2} cy="161" r="4.1" /></React.Fragment>)}
          {range(20).map(i => <React.Fragment key={i}><circle cx="9" cy={9 + i * 8} r="4.1" /><circle cx="91" cy={9 + i * 8} r="4.1" /></React.Fragment>)}
        </g>
        <g fill={c.line}>
          {range(11).map(i => <React.Fragment key={i}><circle cx={9 + i * 8.2} cy="8.6" r="0.75" /><circle cx={9 + i * 8.2} cy="161.4" r="0.75" /></React.Fragment>)}
          {range(18).map(i => <React.Fragment key={i}><circle cx="8.6" cy={17 + i * 8} r="0.75" /><circle cx="91.4" cy={17 + i * 8} r="0.75" /></React.Fragment>)}
        </g>
        <rect x="13.5" y="13.5" width="73" height="143" rx="2" {...line} strokeWidth="0.35" />
      </g>;
    case 'jali':
      return <g>
        <defs><pattern id={`jp${id}`} width="10" height="10" patternUnits="userSpaceOnUse"><g fill="none" stroke={c.line} strokeWidth="0.45"><path d={starPath(4.6, 0.62, 8)} transform="translate(5 5)" /><path d="M0 0 L2 2 M10 0 L8 2 M0 10 L2 8 M10 10 L8 8" /></g></pattern></defs>
        {[c.b, `url(#jp${id})`].map(f => <path key={f} d={`${OUTER} M10 10 V160 H90 V10Z`} fillRule="evenodd" fill={f} />)}
        <rect x="10" y="10" width="80" height="150" {...line} strokeWidth="0.8" /><rect x="12.4" y="12.4" width="75.2" height="145.2" {...line} strokeWidth="0.25" />
        {[[10, 10], [90, 10], [10, 160], [90, 160]].map(([x, y]) => <g key={`${x}-${y}`}><Star x={x} y={y} r={6} n={8} inner={0.72} fill={c.line} /><Star x={x} y={y} r={3.6} n={8} inner={0.72} fill={c.bg} /></g>)}
      </g>;
    case 'band':
      return <g>{[0, 1].map(s => <g key={s} transform={s ? 'rotate(180 50 85)' : undefined}>
        <rect width="100" height="17" fill={c.line} /><rect y="18.5" width="100" height="1" fill={c.line} /><rect y="20.6" width="100" height="0.4" fill={c.line} />
        {range(10).map(i => <g key={i} transform={`translate(${5 + i * 10} 8.5)`}><path d="M0 -6.5 L4.2 0 L0 6.5 L-4.2 0Z" fill={c.bg} /><path d="M0 -4 L2.6 0 L0 4 L-2.6 0Z" fill={c.a} /><circle cx="5" r="0.9" fill={c.bg} /></g>)}
      </g>)}</g>;
    case 'editorial':
      return <g><rect width="100" height="7" fill={c.a} /><rect x="10" y="18" width="80" height="0.5" fill={c.ink} /><rect x="10" y="152" width="80" height="0.5" fill={c.ink} /><circle cx="80" cy="43" r="10" fill={c.a} opacity="0.85" /><circle cx="73" cy="48" r="10" fill="none" stroke={c.ink} strokeWidth="0.35" /></g>;
    case 'bunting':
      return <g>{[[4, 14, 0], [15, 12, 2]].map(([y, sag, o], k) => <g key={k}>
        <path d={`M0 ${y} Q50 ${y + sag * 2} 100 ${y}`} fill="none" stroke={c.ink} strokeWidth="0.4" />
        {range(11).map(i => { const t = (i + 0.5) / 11, yy = y + 4 * sag * t * (1 - t); return <path key={i} d={`M${t * 100 - 3.6} ${yy} h7.2 l-3.6 8Z`} fill={four[(i + o) % 4]} />; })}
      </g>)}
        {range(24).map(i => <circle key={i} cx={4 + rnd(i) * 92} cy={148 + rnd(i + 40) * 20} r={0.8 + rnd(i + 9) * 1.2} fill={four[i % 4]} opacity="0.8" />)}
      </g>;
    case 'balloons':
      return <g>{[[9, 20, 8, 0], [24, 11, 7, 1], [91, 22, 8.4, 2], [77, 10, 6.6, 3], [5, 50, 5.6, 2], [96, 54, 5.6, 0], [7, 132, 6, 1], [94, 128, 6.4, 3], [18, 150, 5, 2], [84, 152, 5, 0]].map(([x, y, r, k], i) => <Balloon key={i} x={x} y={y} r={r} fill={four[k]} line={c.ink} />)}</g>;
    case 'confetti':
      return <g>{range(90).map(i => {
        const x = rnd(i) * 100, t = rnd(i + 200), y = i % 2 ? t * t * 40 : H - t * t * 34, f = four[i % 4];
        return i % 3 === 0 ? <circle key={i} cx={x} cy={y} r={0.9 + rnd(i + 3)} fill={f} />
          : i % 3 === 1 ? <rect key={i} x={x} y={y} width="3.4" height="1.4" rx="0.4" fill={f} transform={`rotate(${rnd(i + 7) * 180} ${x} ${y})`} />
          : <path key={i} d={`M${x} ${y} q1.2 -1.8 2.4 0 t2.4 0`} stroke={f} strokeWidth="0.7" fill="none" transform={`rotate(${rnd(i + 8) * 180} ${x} ${y})`} />;
      })}</g>;
    case 'stars':
      return <g>{range(64).map(i => {
        // Larger stars keep to the top and bottom, away from the lettering.
        const x = rnd(i + 1) * 100, t = rnd(i + 90), big = i % 4 === 0;
        return big ? <Star key={i} x={x} y={i % 8 ? t * 22 : 150 + t * 16} r={1.5 + rnd(i) * 1.7} inner={0.22} fill={c.line} />
          : <circle key={i} cx={x} cy={t * H} r={0.2 + rnd(i + 4) * 0.35} fill={c.line} opacity="0.7" />;
      })}
        <rect x="5" y="5" width="90" height="160" rx="3" {...line} strokeWidth="0.4" /></g>;
    case 'clouds':
      return <g>{range(12).map(i => <Star key={i} x={8 + rnd(i) * 84} y={6 + rnd(i + 30) * 16} r={1 + rnd(i + 3)} inner={0.4} n={5} fill={c.line} o={0.7} />)}
        <Cloud x={14} y={26} s={0.9} fill="#fff" /><Cloud x={88} y={40} s={0.85} fill="#fff" /><Cloud x={74} y={12} s={0.6} fill="#fff" o={0.8} />
        <Cloud x={8} y={152} s={1.9} fill={c.b} /><Cloud x={92} y={150} s={1.8} fill={c.b} /><Cloud x={50} y={167} s={2.2} fill={c.a} o={0.6} /><Cloud x={20} y={167} s={1.7} fill="#fff" /><Cloud x={82} y={168} s={1.7} fill="#fff" /></g>;
    case 'gingham':
      return <g>
        <defs><pattern id={`gp${id}`} width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill={c.bg} /><rect width="4" height="8" fill={c.a} opacity="0.5" /><rect width="8" height="4" fill={c.a} opacity="0.5" /></pattern></defs>
        <rect width={W} height={H} fill={`url(#gp${id})`} /><rect x="9" y="9" width="82" height="152" rx="5" fill={c.bg} /><rect x="11" y="11" width="78" height="148" rx="4" {...line} strokeWidth="0.45" strokeDasharray="1.8 1.2" />
      </g>;
    case 'rays':
      return <g>
        <g className="art-rays">{range(36).map(i => { const a = rad(i * 10), b = rad(i * 10 + 5); return <path key={i} d={`M50 37 L${50 + Math.cos(a) * 180} ${37 + Math.sin(a) * 180} L${50 + Math.cos(b) * 180} ${37 + Math.sin(b) * 180}Z`} fill={c.b} opacity="0.32" />; })}</g>
        <circle cx="50" cy="37" r="21" fill={c.bg} /><circle cx="50" cy="37" r="21" {...line} strokeWidth="0.5" /><circle cx="50" cy="37" r="23" {...line} strokeWidth="0.25" strokeDasharray="0.6 1.4" />
        <rect x="5" y="5" width="90" height="160" {...line} strokeWidth="0.45" />
      </g>;
    case 'hills':
      return <g>
        <Cloud x={18} y={22} s={0.8} fill="#fff" o={0.9} /><Cloud x={82} y={16} s={0.65} fill="#fff" o={0.9} />
        <path d="M0 138 Q24 120 52 135 T100 128 V170 H0Z" fill={c.a} opacity="0.65" /><path d="M0 150 Q30 134 60 147 T100 143 V170 H0Z" fill={c.leaf} opacity="0.75" /><path d="M0 162 Q40 149 100 160 V170 H0Z" fill={c.leaf} />
        <House c={{ ...c, a: c.line, b: c.bg }} x={74} y={138} s={0.85} />
        {[[14, 144], [22, 147], [91, 142]].map(([x, y]) => <g key={x}><rect x={x - 0.4} y={y} width="0.8" height="5" fill={c.ink} /><ellipse cx={x} cy={y - 3} rx="3" ry="5.5" fill={c.leaf} stroke={c.ink} strokeWidth="0.2" /></g>)}
      </g>;
  }
};
