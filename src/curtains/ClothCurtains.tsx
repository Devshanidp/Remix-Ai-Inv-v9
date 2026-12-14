import { useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { playVelvetChime } from '../palace/chime';
import { cardFacts, initial, parseSchedule, scheduleIcon } from '../palace/RoyalPalace';

// Two cloth openings: "Royal Velvet" (burgundy velvet, parted by tapping a gold wax seal) and
// "Silk Organza" (a see-through silk veil that blows open by itself). Both reveal ClothCard.
// The pages after the card are the shared ones, in matching colours (see PageArt).

export type Cloth = 'velvet' | 'silk';
const SIDES = ['left', 'right'] as const;
const SERIF = { fontFamily: '"Cormorant Garamond", "Noto Serif Malayalam", Georgia, serif' };
const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

/* ---------- Royal Velvet ---------- */
const PILE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='v'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23v)' opacity='0.65'/%3E%3C/svg%3E")`;
const FOLDS = 'rgba(18,2,6,.74) 0%, rgba(92,13,34,.35) 3.5%, rgba(150,28,60,.36) 6%, rgba(42,4,14,.68) 9.5%, rgba(16,1,5,.82) 12.5%';

const VelvetPanel = ({ left }: { left: boolean }) => (
  <div className={`relative w-full h-full flex ${left ? 'justify-end' : 'justify-start flex-row-reverse'}`} style={{
    backgroundColor: '#4a0a1b',
    backgroundImage: `repeating-linear-gradient(${left ? 90 : 270}deg, ${FOLDS}), radial-gradient(circle at ${left ? 75 : 25}% 45%, rgba(178,34,72,.5), rgba(22,2,7,.9) 88%)`,
    boxShadow: `${left ? 12 : -12}px 0 40px rgba(0,0,0,.85)`,
  }}>
    <div className="absolute inset-0 opacity-25 mix-blend-overlay" style={{ backgroundImage: PILE }} />
    <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent" />
    <div className={`relative h-full flex ${left ? '' : 'flex-row-reverse ml-0 mr-auto'}`}>
      <div className="w-3 sm:w-5 h-full" style={{ background: 'repeating-linear-gradient(180deg, #92400e 0px, #fbbf24 6px, #78350f 12px, #f59e0b 18px)', boxShadow: 'inset 0 0 6px rgba(0,0,0,.65)' }} />
      <div className={`w-1.5 sm:w-2 h-full ${left ? 'border-r' : 'border-l'} border-amber-300/60`} style={{ background: `linear-gradient(${left ? 90 : 270}deg, #b45309 0%, #fde68a 45%, #d97706 80%, #451a03 100%)` }} />
    </div>
  </div>
);

const roman = (n: number) => {
  let out = '';
  for (const [v, r] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as [number, string][])
    while (n >= v) { out += r; n -= v; }
  return out;
};

export const VelvetEntrance = ({ names, date, onOpenStart, onOpened }: { names: string[]; date: string; onOpenStart?: () => void; onOpened: () => void }) => {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const still = useReducedMotion();
  // The page underneath must not scroll until the curtains are gone.
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = before; };
  }, []);

  const enter = () => {
    if (open) return;
    setOpen(true);
    if (sound) playVelvetChime();
    onOpenStart?.();
    if (still) onOpened();     // no slide to wait for
  };
  const letters = names.map(initial).filter(Boolean).join('&');
  const year = Number((date || '').slice(0, 4));

  return (
    <motion.div className={`fixed inset-0 z-[90] overflow-hidden ${open ? 'pointer-events-none' : 'cursor-pointer'}`} onClick={enter} exit={{ opacity: 0, transition: { duration: still ? 0.35 : 0.15 } }}>
      {SIDES.map(side => (
        <motion.div key={side} aria-hidden="true" className={`absolute inset-y-0 w-1/2 ${side === 'left' ? 'left-0' : 'right-0'} will-change-transform`}
          initial={{ x: '0%' }} animate={{ x: open && !still ? (side === 'left' ? '-100%' : '100%') : '0%' }} transition={{ duration: 1.6, ease: EASE }}
          onAnimationComplete={() => { if (open && side === 'left') onOpened(); }}>
          <VelvetPanel left={side === 'left'} />
        </motion.div>
      ))}
      <motion.div animate={{ opacity: open ? 0 : 0.7 }} transition={{ duration: 0.3 }} className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-black" />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.button type="button" disabled={open} aria-label="Tap to open the invitation"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={open ? { scale: 1.25, opacity: 0, transition: { duration: 0.35 } } : { scale: 1, opacity: 1, transition: { duration: 0.9, ease: 'easeOut' } }}
          whileHover={open ? undefined : { scale: 1.06 }} whileTap={open ? undefined : { scale: 0.96 }}
          className="group relative pointer-events-auto cursor-pointer select-none flex flex-col items-center rounded-3xl focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-amber-200">
          <motion.span animate={{ scale: [1, 1.14, 1], opacity: [0.4, 0.75, 0.4] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-10 rounded-full" style={{ background: 'radial-gradient(circle, rgba(251,191,36,.4), transparent 68%)' }} />
          {/* Wax seal: an uneven rim, then the stamped dish */}
          <span className="relative size-40 flex items-center justify-center" style={{ filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.7))' }}>
            <span className="absolute inset-0" style={{ borderRadius: '48% 52% 50% 50% / 51% 48% 52% 49%', background: 'radial-gradient(circle at 30% 25%, #fde68a 0%, #d97706 38%, #92400e 78%, #451a03 100%)', boxShadow: 'inset 0 3px 8px rgba(255,251,235,.75), inset 0 -6px 14px rgba(69,26,3,.9)' }} />
            <span className="relative size-[122px] rounded-full overflow-hidden flex items-center justify-center" style={{ background: 'radial-gradient(circle at 65% 70%, #d98a12 0%, #a34a08 55%, #6b2f0c 100%)', boxShadow: 'inset 0 4px 10px rgba(40,14,2,.85), inset 0 -2px 5px rgba(253,230,138,.45), 0 0 0 2px rgba(253,230,138,.35)' }}>
              <svg viewBox="0 0 120 120" className="w-full h-full text-amber-50 p-1.5" fill="none" style={{ filter: 'drop-shadow(0 1px 1px rgba(69,26,3,.9))' }}>
                <circle cx="60" cy="60" r="54" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 3.5" opacity=".8" />
                <path d="M48 31L50 20L56 26L60 17L64 26L70 20L72 31H48Z" fill="currentColor" />
                <text x="60" y="72" textAnchor="middle" fill="currentColor" style={{ ...SERIF, fontWeight: 700, fontSize: letters.length > 1 ? 34 : 42 }}>{letters}</text>
                {year > 1900 && <text x="60" y="91" textAnchor="middle" fill="currentColor" style={{ ...SERIF, fontWeight: 700, fontSize: 11 }}>{roman(year)}</text>}
              </svg>
              <span className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-100/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </span>
          </span>
          <span className="relative mt-6 px-6 min-h-11 flex items-center rounded-full bg-[#1c0308] border border-amber-400/50 text-[19px] font-semibold text-amber-100 shadow-[0_10px_25px_rgba(0,0,0,.6)]" style={SERIF}>Tap to Open</span>
        </motion.button>
      </div>

      {!open && (
        <button type="button" onClick={e => { e.stopPropagation(); setSound(s => !s); }} aria-label={sound ? 'Turn the chime off' : 'Turn the chime on'}
          className="absolute right-4 top-[calc(16px+env(safe-area-inset-top))] size-11 rounded-full bg-black/60 text-amber-200 border border-amber-300/40 flex items-center justify-center shadow-lg cursor-pointer">
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      )}
    </motion.div>
  );
};

/* ---------- Silk Organza ---------- */
const WAIT = 0.6, BLOW = 2.3;   // the veil hangs for a moment, then the breeze takes it
const petal = 'M0 -18 C6 -12, 6 -4, 0 0 C-6 -4, -6 -12, 0 -18 Z';

const SilkPanel = ({ left }: { left: boolean }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <div className="relative w-full h-full overflow-hidden" style={{
      backgroundColor: 'rgba(250,243,230,.62)',
      backgroundImage: `repeating-linear-gradient(${left ? 90 : 270}deg, rgba(255,255,255,.5) 0%, rgba(214,188,148,.34) 4%, rgba(255,253,249,.6) 8%, rgba(205,176,132,.32) 12%, rgba(255,255,255,.5) 16%), radial-gradient(circle at ${left ? 80 : 20}% 35%, rgba(255,246,224,.5), rgba(240,226,202,.45) 85%)`,
    }}>
      <svg className="absolute inset-0 w-full h-full" fill="none">
        <defs>
          <pattern id={id} width="180" height="180" patternUnits="userSpaceOnUse" stroke="rgba(176,136,76,.42)">
            <path d="M20 160 C45 120,75 110,90 90 C105 70,135 60,160 20" strokeWidth="1" strokeLinecap="round" />
            <g transform="translate(90 90)" fill="rgba(255,252,245,.6)" strokeWidth=".7">
              {[0, 72, 144, 216, 288].map(a => <path key={a} d={petal} transform={`rotate(${a})`} />)}
              <circle r="2.5" fill="rgba(200,155,84,.6)" stroke="none" />
            </g>
            <g fill="rgba(255,250,240,.45)" strokeWidth=".6"><path d="M52 122 C42 114,42 104,52 98 C58 106,58 115,52 122 Z" /><path d="M128 58 C138 66,138 76,128 82 C122 74,122 65,128 58 Z" /></g>
            <g fill="rgba(214,172,104,.55)" stroke="none"><circle cx="38" cy="42" r="1.5" /><circle cx="145" cy="138" r="1.6" /></g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      {/* Embroidered seam, and a glint of light crossing the cloth */}
      <div className={`absolute inset-y-0 w-10 sm:w-14 ${left ? 'right-0 border-r bg-gradient-to-l' : 'left-0 border-l bg-gradient-to-r'} border-amber-500/50 from-amber-100/60 to-transparent`}>
        <div className={`absolute inset-y-0 w-px bg-gradient-to-b from-transparent via-amber-500/60 to-transparent ${left ? 'right-2.5' : 'left-2.5'}`} />
      </div>
      <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
        initial={{ x: left ? '-60%' : '60%', opacity: 0.2 }} animate={{ x: left ? '120%' : '-120%', opacity: [0.2, 0.8, 0.1] }} transition={{ delay: WAIT, duration: BLOW * 0.9, ease: 'easeInOut' }} />
    </div>
  );
};

export const SilkEntrance = ({ onOpened }: { onOpened: () => void }) => {
  const still = useReducedMotion();
  const done = useRef(onOpened);
  done.current = onOpened;
  useEffect(() => {
    const t = setTimeout(() => done.current(), still ? 500 : (WAIT + BLOW) * 1000);
    return () => clearTimeout(t);
  }, [still]);
  return (
    <motion.div aria-hidden="true" className="fixed inset-0 z-[90] overflow-hidden" exit={{ opacity: 0, transition: { duration: 0.25 } }}>
      {SIDES.map(side => {
        const d = side === 'left' ? -1 : 1;
        return (
          <motion.div key={side} className={`absolute inset-y-0 w-[54%] ${side === 'left' ? '-left-[4%]' : '-right-[4%]'} backdrop-blur-[6px] will-change-transform`}
            style={{ transformOrigin: `top ${side}` }}
            initial={{ x: '0%', skewX: 0, scaleX: 1, opacity: 1 }}
            animate={still ? {} : { x: [0, 14, 54, 88, 104].map(v => `${v * d}%`), skewX: [0, 5.5, 8.5, 3.5, 0].map(v => v * d), scaleX: [1, 1.05, 0.92, 0.84, 0.8], opacity: [1, 0.98, 0.92, 0.72, 0] }}
            transition={{ delay: WAIT, duration: BLOW, times: [0, 0.24, 0.58, 0.85, 1], ease: 'easeInOut' }}>
            <SilkPanel left={side === 'left'} />
          </motion.div>
        );
      })}
    </motion.div>
  );
};

/* ---------- The card behind the cloth ---------- */
const LOOK = {
  velvet: { ground: 'radial-gradient(circle at 50% 15%, #6b1229 0%, #43091a 55%, #270410 100%)', card: '#fbf6ee', edge: '#b8862f', ink: '#3b0714', soft: '#8a4a12', button: '#4a0b1b', hover: '#651228', again: '#fbe7c0' },
  silk: { ground: 'radial-gradient(circle at 50% 18%, #fffaee 0%, #f7eedf 55%, #ebdec9 100%)', card: 'rgba(255,255,255,.75)', edge: '#b59563', ink: '#2b2622', soft: '#7d5a24', button: '#2b2622', hover: '#463e36', again: '#5e4518' },
};

const Divider = ({ cloth }: { cloth: Cloth }) => (
  <svg viewBox="0 0 260 28" fill="none" className="w-56 my-6" style={{ color: LOOK[cloth].edge }} aria-hidden="true">
    <path d="M130 14C112 14 105 6 88 6C72 6 66 14 44 14H0M130 14C148 14 155 6 172 6C188 6 194 14 216 14H260" stroke="currentColor" />
    {cloth === 'velvet' ? <path d="M130 4L137 14L130 24L123 14Z" fill="currentColor" />
      : <path d="M130 3C134 9 135 12 130 14C125 12 126 9 130 3ZM130 25C134 19 135 16 130 14C125 16 126 19 130 25ZM119 14C125 10 128 10 130 14C128 18 125 18 119 14ZM141 14C135 10 132 10 130 14C132 18 135 18 141 14Z" fill="currentColor" />}
    <circle cx="102" cy="14" r="1.6" fill="currentColor" /><circle cx="158" cy="14" r="1.6" fill="currentColor" />
  </svg>
);

// Sunlit dust around the silk card
const Motes = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
    {Array.from({ length: 14 }, (_, i) => (
      <motion.span key={i} className="absolute rounded-full bg-amber-400" style={{ left: `${(i * 19 + 7) % 94}%`, top: `${(i * 29 + 11) % 90}%`, width: i % 3 + 3, height: i % 3 + 3 }}
        initial={{ opacity: 0 }} animate={{ opacity: [0.1, 0.7, 0.1], y: [-14, 14, -14], x: [-8, 8, -8] }} transition={{ duration: 6 + (i % 5) * 1.4, delay: (i % 4) * 0.7, repeat: Infinity, ease: 'easeInOut' }} />
    ))}
  </div>
);

export const ClothCard = ({ cloth, names, top, occasion, wedding, date, time, location, photo, onReply, onSchedule, onReplay }: {
  cloth: Cloth; names: string[]; top: string; occasion: string; wedding: boolean; date: string; time: string; location: string; photo?: string;
  onReply?: () => void; onSchedule?: () => void; onReplay: () => void;
}) => {
  const [run, setRun] = useState(0);     // each replay plays the silk card's zoom again
  const still = useReducedMotion();
  const c = LOOK[cloth], silk = cloth === 'silk';
  const long = Math.max(...names.map(n => n.length)) > 9;
  const Crest = silk ? Sparkles : Heart;
  return (
    <section className="relative min-h-[100svh] flex items-center px-3 py-16 overflow-hidden" style={{ background: c.ground }}>
      {silk && <Motes />}
      <button type="button" onClick={() => { setRun(r => r + 1); onReplay(); }} className="absolute z-10 top-3 right-3 min-h-11 px-4 rounded-full flex items-center gap-2 text-[14px] font-medium hover:bg-white/20 transition-colors cursor-pointer" style={{ color: c.again }}>
        <RotateCcw size={16} /> Replay opening
      </button>
      <motion.div key={run} initial={silk && !still ? { scale: 1.15, opacity: 0.35 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ delay: WAIT, duration: 2.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full border px-5 py-12 text-center shadow-[0_30px_70px_-20px_rgba(60,30,12,.35)]" style={{ background: c.card, borderColor: `${c.edge}80` }}>
        <div className="absolute inset-2.5 border pointer-events-none" style={{ borderColor: `${c.edge}55` }} />
        {silk
          ? ['top-3 left-3', 'top-3 right-3 rotate-90', 'bottom-3 right-3 rotate-180', 'bottom-3 left-3 -rotate-90'].map(at => (
            <svg key={at} viewBox="0 0 60 60" className={`absolute ${at} size-10`} fill="none" style={{ color: `${c.edge}b0` }} aria-hidden="true"><path d="M4 54C4 26 26 4 54 4" stroke="currentColor" strokeWidth="1.2" /><path d="M16 24C12 18 16 12 24 16C20 20 18 22 16 24Z" fill="currentColor" /></svg>))
          : ['top-2.5 left-2.5 border-t-2 border-l-2', 'top-2.5 right-2.5 border-t-2 border-r-2', 'bottom-2.5 left-2.5 border-b-2 border-l-2', 'bottom-2.5 right-2.5 border-b-2 border-r-2'].map(at =>
            <div key={at} className={`absolute ${at} size-4`} style={{ borderColor: c.edge }} />)}
        <div className="relative flex flex-col items-center" style={{ ...SERIF, color: c.ink }}>
          {photo
            ? <img src={photo} alt={names.join(' & ')} className={`w-44 aspect-[3/4] object-cover border p-1.5 mb-6 ${silk ? 'rounded-full' : ''}`} style={{ borderColor: c.edge }} />
            : <span className="size-13 rounded-full border flex items-center justify-center mb-6 bg-amber-50" style={{ borderColor: `${c.edge}80`, color: silk ? c.soft : '#7a1530' }}><Crest size={20} /></span>}
          <p className="text-[19px] italic font-medium" style={{ color: c.soft }}>{top}</p>
          <h1 className={`mt-3 font-medium leading-[1.04] [overflow-wrap:anywhere] ${long ? 'text-[42px]' : 'text-[58px]'}`}>
            {names.map((n, i) => <span key={i} className="block">{i > 0 && <span className="block italic text-[0.6em]" style={{ color: c.soft }}>&amp;</span>}{n}</span>)}
          </h1>
          <Divider cloth={cloth} />
          <p className="max-w-xs text-[21px] italic font-medium leading-relaxed text-pretty">
            {!wedding ? 'It would be a joy to celebrate with you'
              : silk ? `joyfully invite you to share in their ${(occasion || 'wedding').toLowerCase()}`
                : `request the honour of your presence at their ${(occasion || 'wedding').toLowerCase()}`}
          </p>
          <dl className="w-full mt-8 border-y divide-y" style={{ borderColor: `${c.edge}66` }}>
            {cardFacts(date, time, location).map(f => (
              <div key={f.k} className="py-4" style={{ borderColor: `${c.edge}44` }}>
                <dt className="text-[17px] font-medium" style={{ color: c.soft }}>{f.k}</dt>
                <dd className="text-[25px] leading-tight font-semibold lining-nums [overflow-wrap:anywhere]">{f.v}{f.s && <span className="block text-[18px] font-medium">{f.s}</span>}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 w-full max-w-xs flex flex-col gap-3 text-[18px] font-semibold">
            {onReply && <button type="button" onClick={onReply} className="min-h-13 text-amber-50 bg-[var(--b)] hover:bg-[var(--h)] transition-colors cursor-pointer" style={{ ['--b' as any]: c.button, ['--h' as any]: c.hover }}>Kindly reply</button>}
            {onSchedule && <button type="button" onClick={onSchedule} className="min-h-13 border bg-white/50 hover:bg-white transition-colors cursor-pointer" style={{ borderColor: `${c.edge}99` }}>See the celebrations</button>}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

/* ---------- The customer's schedule, in the page's own colours ---------- */
export const ClothSchedule = ({ schedule }: { schedule: string }) => (
  <ul className="space-y-3" style={SERIF}>
    {parseSchedule(schedule).map((x, i) => {
      const Icon = scheduleIcon(x.title);
      return (
        <li key={i} className="flex items-center gap-4 text-left border p-4 bg-[var(--card)] border-[var(--line)]/40 text-[var(--ink)]">
          <span className="shrink-0 size-11 rounded-full border border-[var(--line)]/60 text-[var(--line)] flex items-center justify-center"><Icon size={19} /></span>
          <span className="min-w-0">
            {x.time && <span className="block text-[17px] font-semibold opacity-85 lining-nums">{x.time}</span>}
            <span className="block text-[23px] leading-tight font-semibold [overflow-wrap:anywhere]">{x.title}</span>
          </span>
        </li>
      );
    })}
  </ul>
);
