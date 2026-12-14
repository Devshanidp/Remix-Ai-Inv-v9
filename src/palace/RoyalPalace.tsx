import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { DoorClosed, MapPin, Music, Sparkles, Sun, Utensils, Volume2, VolumeX } from 'lucide-react';
import { playPalaceChime } from './chime';

// "Royal Palace": two ivory and gold palace doors swing open on a framed invitation card.
// The pages after the card are the shared ones, in the same ivory and gold (see PageArt).

const SWING = { duration: 1.8, ease: [0.65, 0, 0.35, 1] as [number, number, number, number] };
const CINZEL = { fontFamily: '"Cinzel", Georgia, serif' };
const SERIF = { fontFamily: '"Cormorant Garamond", "Noto Serif Malayalam", Georgia, serif' };
const BRASS = 'linear-gradient(180deg, #F6E299 0%, #B8872D 45%, #6E4B10 100%)';
const PANEL = {
  background: 'radial-gradient(circle at 50% 50%, #FFFDF8 0%, #EFE0C4 75%, #DEC79E 100%)',
  boxShadow: 'inset 0 4px 12px rgba(120,82,24,.28), inset 0 -2px 6px rgba(255,255,255,.8)',
};
const GRAIN = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .42 0 0 0 0 .3 0 0 0 0 .1 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`;

/* ---------- One carved door ---------- */
const Door = ({ side }: { side: 'left' | 'right' }) => {
  const left = side === 'left';
  return (
    <div className="relative w-full h-full p-2 sm:p-6 overflow-hidden bg-[#D9C093]">
      <div
        className="relative w-full h-full border-[3px] sm:border-[5px] border-[#C59B43] flex flex-col justify-between p-2.5 sm:p-5"
        style={{
          background: 'linear-gradient(145deg, #FBF6EC 0%, #F1E3C8 50%, #E6D2AE 100%)',
          boxShadow: 'inset 0 2px 10px rgba(255,255,255,.9), inset 0 -4px 16px rgba(133,94,28,.32), 0 8px 24px rgba(68,45,12,.25)',
        }}
      >
        <div className="absolute inset-1.5 sm:inset-2.5 border border-[#9E7324]/55" />
        {/* Hinges on the outer edge, studs beside them */}
        {['top-[14%]', 'bottom-[14%]'].map(at => (
          <div key={at} className={`absolute ${at} ${left ? '-left-1.5 sm:-left-2' : '-right-1.5 sm:-right-2'} w-3 sm:w-4 h-12 sm:h-16 rounded-xs z-20`} style={{ background: BRASS, boxShadow: '0 3px 8px rgba(0,0,0,.45)' }} />
        ))}
        {[12, 36, 64, 88].map(top => (
          <div key={top} className={`hidden sm:block absolute ${left ? 'left-2' : 'right-2'} w-2.5 h-2.5 rounded-full z-20`}
            style={{ top: `${top}%`, background: 'radial-gradient(circle at 35% 35%, #FFF3C4 0%, #C59B43 55%, #6B4810 100%)' }} />
        ))}

        {/* Scalloped arch with a lotus star */}
        <div className="relative h-[30%] border-2 border-[#B88932] overflow-hidden" style={PANEL}>
          <svg viewBox="0 0 300 180" preserveAspectRatio="none" className="absolute inset-0 w-full h-full text-[#B3832B]" fill="none" stroke="currentColor">
            <path d="M16 172 V78 C16 42,65 36,95 24 C118 15,138 8,150 6 C162 8,182 15,205 24 C235 36,284 42,284 78 V172 Z" strokeWidth="2.2" fill="rgba(212,172,92,.08)" vectorEffect="non-scaling-stroke" />
            <path d="M26 164 V82 C26 52,70 46,98 35 C119 26,138 20,150 18 C162 20,181 26,202 35 C230 46,274 52,274 82 V164 Z" strokeWidth="1" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
          </svg>
          <svg viewBox="112 60 76 76" className="absolute inset-0 m-auto h-[44%] text-[#B3832B] translate-y-[8%]" fill="none" stroke="currentColor">
            <circle cx="150" cy="98" r="34" strokeWidth="1.4" fill="rgba(255,250,238,.65)" /><circle cx="150" cy="98" r="22" strokeWidth="1" />
            <polygon points="150,68 158,88 180,98 158,108 150,128 142,108 120,98 142,88" strokeWidth="1.2" fill="rgba(197,155,67,.22)" />
            <circle cx="150" cy="98" r="5" fill="currentColor" />
          </svg>
        </div>

        {/* Jaali lattice, with half of the crest at the seam */}
        <div className="relative h-[36%] my-2.5 sm:my-4 border-2 border-[#B88932] overflow-hidden" style={PANEL}>
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" fill="none">
            <defs>
              <pattern id={`palace-jaali-${side}`} width="48" height="48" patternUnits="userSpaceOnUse" stroke="rgba(179,131,43,.36)">
                <path d="M24 0 L48 24 L24 48 L0 24 Z" /><circle cx="24" cy="24" r="10" strokeWidth=".9" /><circle cx="24" cy="24" r="2.2" fill="rgba(179,131,43,.45)" stroke="none" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#palace-jaali-${side})`} />
          </svg>
          <div className={`absolute top-1/2 -translate-y-1/2 ${left ? 'right-0 translate-x-1/2' : 'left-0 -translate-x-1/2'} w-44 h-44 sm:w-56 sm:h-56 rounded-full border-[3px] border-[#C59B43] flex items-center justify-center`}
            style={{ background: 'radial-gradient(circle, rgba(255,250,235,.95) 0%, rgba(235,212,165,.92) 70%, rgba(197,155,67,.85) 100%)', boxShadow: '0 0 25px rgba(140,98,28,.35)' }}>
            <div className="w-[84%] h-[84%] rounded-full border border-dashed border-[#9E7324]/70" />
          </div>
        </div>

        {/* Double diamond */}
        <div className="relative h-[26%] border-2 border-[#B88932] overflow-hidden" style={PANEL}>
          <svg viewBox="0 0 300 140" preserveAspectRatio="none" className="absolute inset-0 w-full h-full text-[#B3832B]" fill="none" stroke="currentColor">
            <rect x="16" y="14" width="268" height="112" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <polygon points="150,20 272,70 150,120 28,70" strokeWidth="1.3" fill="rgba(197,155,67,.1)" vectorEffect="non-scaling-stroke" />
          </svg>
          <svg viewBox="0 0 44 44" className="absolute inset-0 m-auto h-[30%] text-[#B3832B]" fill="none" stroke="currentColor"><circle cx="22" cy="22" r="20" strokeWidth="1.5" fill="rgba(255,251,242,.8)" /><circle cx="22" cy="22" r="6" fill="currentColor" /></svg>
        </div>

        {/* Gilded meeting edge */}
        <div className={`absolute top-0 bottom-0 ${left ? 'right-0' : 'left-0'} w-3 sm:w-4 z-10`}
          style={{ background: `linear-gradient(${left ? 90 : 270}deg, #B8872D 0%, #F8E59E 50%, #8C6218 100%)`, boxShadow: `${left ? -2 : 2}px 0 8px rgba(110,74,14,.35)` }} />
      </div>
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: GRAIN }} />
    </div>
  );
};

/* ---------- The opening ---------- */
export const initial = (name: string) => [...name.trim().replace(/^((dr|adv|er|prof|mr|mrs|ms)\.?|the)\s+/i, '')][0]?.toUpperCase() || '';

export const PalaceEntrance = ({ names, onOpenStart, onOpened }: { names: string[]; onOpenStart?: () => void; onOpened: () => void }) => {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const still = useReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const enter = () => {
    if (open) return;
    setOpen(true);
    if (sound) playPalaceChime();
    onOpenStart?.();
    timer.current = setTimeout(onOpened, still ? 100 : 1750);
  };
  const letters = names.map(initial).filter(Boolean);

  return (
    <motion.div className={`fixed inset-0 z-[90] overflow-hidden ${open ? 'pointer-events-none' : ''}`} style={{ perspective: 1500 }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}>
      {(['left', 'right'] as const).map(side => (
        <motion.div key={side} aria-hidden="true"
          className={`absolute inset-y-0 w-1/2 ${side === 'left' ? 'left-0' : 'right-0'} will-change-transform`}
          style={{ transformOrigin: `${side} center`, boxShadow: `${side === 'left' ? 18 : -18}px 0 45px rgba(38,24,6,.45)` }}
          initial={{ rotateY: 0 }} animate={{ rotateY: open && !still ? (side === 'left' ? -105 : 105) : 0 }} transition={SWING}>
          <Door side={side} />
          {/* The door darkens as it turns away from the light */}
          <motion.div className={`absolute inset-0 ${side === 'left' ? 'bg-gradient-to-r' : 'bg-gradient-to-l'} from-black/30 via-amber-950/60 to-black/80`}
            initial={{ opacity: 0 }} animate={{ opacity: open ? 0.58 : 0 }} transition={SWING} />
        </motion.div>
      ))}

      <motion.div animate={{ opacity: open ? 0 : 0.85 }} transition={{ duration: 0.35 }} className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#5C3D0C]/80" />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.button type="button" onClick={enter} disabled={open} aria-label="Tap to enter the invitation"
          initial={{ scale: 0.88, opacity: 0 }}
          animate={open ? { scale: 1.35, opacity: 0, rotate: 18, transition: { duration: 0.65, ease: SWING.ease } } : { scale: 1, opacity: 1, transition: { duration: 0.85 } }}
          whileHover={open ? undefined : { scale: 1.06 }} whileTap={open ? undefined : { scale: 0.95 }}
          className="group relative pointer-events-auto cursor-pointer select-none rounded-full focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#4A2E04]">
          <motion.span animate={{ scale: [1, 1.16, 1], opacity: [0.35, 0.7, 0.35] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-6 rounded-full" style={{ background: 'radial-gradient(circle, rgba(251,191,36,.6), transparent 70%)' }} />
          <span className="relative flex w-40 h-40 sm:w-44 sm:h-44 rounded-full p-2.5"
            style={{ background: 'conic-gradient(from 45deg, #9A6B1E, #FCE79C, #C59436, #7A5110, #F7DF8B, #9A6B1E)', boxShadow: '0 22px 50px rgba(45,28,6,.65), inset 0 2px 6px rgba(255,253,240,.9), inset 0 -4px 10px rgba(82,52,8,.85)' }}>
            <span className="relative w-full h-full rounded-full flex flex-col items-center justify-center overflow-hidden"
              style={{ background: 'radial-gradient(circle at 35% 30%, #FFFDF8 0%, #F7EAD2 65%, #E3C996 100%)', boxShadow: 'inset 0 3px 10px rgba(120,82,20,.35), 0 0 0 2px #8F6319' }}>
              <svg viewBox="0 0 140 140" className="absolute inset-1.5 w-[calc(100%-12px)] h-[calc(100%-12px)] text-[#B8872D]/65" fill="none" stroke="currentColor">
                <circle cx="70" cy="70" r="66" strokeDasharray="2.5 3.5" /><circle cx="70" cy="70" r="60" strokeWidth=".75" />
              </svg>
              <span className="text-[28px] sm:text-3xl font-semibold tracking-[0.06em] text-[#5C3D0C] leading-none" style={CINZEL}>{letters.join(' & ')}</span>
              <span className="w-12 h-px bg-gradient-to-r from-transparent via-[#B8872D] to-transparent my-2.5" />
              <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6E4B10]">Tap to enter</span>
              <span className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/60 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </span>
          </span>
        </motion.button>
      </div>

      {!open && (
        <button type="button" onClick={() => setSound(s => !s)} aria-label={sound ? 'Turn the chime off' : 'Turn the chime on'}
          className="absolute right-4 top-[calc(16px+env(safe-area-inset-top))] size-11 rounded-full bg-[#3A2507]/85 text-amber-200 border border-amber-300/40 flex items-center justify-center shadow-lg cursor-pointer">
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      )}
    </motion.div>
  );
};

/* ---------- The card behind the doors ---------- */
const Flourish = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 260 28" fill="none" className={`text-[#9E7324]/70 ${className}`} aria-hidden="true">
    <path d="M130 14C112 14 106 5 88 5C72 5 66 14 44 14H0M130 14C148 14 154 5 172 5C188 5 194 14 216 14H260" stroke="currentColor" />
    <path d="M130 4L137 14L130 24L123 14L130 4Z" fill="currentColor" /><circle cx="102" cy="14" r="1.8" fill="currentColor" /><circle cx="158" cy="14" r="1.8" fill="currentColor" />
  </svg>
);

export const cardFacts = (date: string, time: string, location: string): { k: string; v: string; s?: string }[] => {
  const day = date ? new Date(`${date}T00:00:00`) : null;
  const [venue, ...rest] = (location || '').split(',').map(s => s.trim());
  return [
    { k: day ? day.toLocaleDateString('en-GB', { weekday: 'long' }) : 'Date', v: day ? day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'To be announced' },
    ...(time ? [{ k: 'Time', v: new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }] : []),
    ...(venue ? [{ k: 'Venue', v: venue, s: rest.join(', ') }] : []),
  ];
};

export const PalaceCard = ({ names, top, occasion, wedding, date, time, location, photo, onAccept, onFestivities, onCloseDoors }: {
  names: string[]; top: string; occasion: string; wedding: boolean; date: string; time: string; location: string; photo?: string;
  onAccept?: () => void; onFestivities?: () => void; onCloseDoors: () => void;
}) => {
  const facts = cardFacts(date, time, location);
  const long = Math.max(...names.map(n => n.length)) > 9;
  return (
    <section className="relative min-h-[100svh] flex items-center px-3 py-16" style={{ background: 'radial-gradient(circle at 50% 15%, #FFF8E4 0%, #F9EED6 50%, #EBD9B6 100%)' }}>
      <button type="button" onClick={onCloseDoors} className="absolute top-3 right-3 min-h-11 px-4 rounded-full flex items-center gap-2 text-[14px] font-medium text-[#6E4B10] hover:bg-white/60 transition-colors cursor-pointer">
        <DoorClosed size={17} /> Close doors
      </button>
      <div className="relative w-full bg-white/80 border-2 border-[#C59B43]/45 px-5 py-12 text-center shadow-[0_30px_70px_-20px_rgba(92,61,12,.28)]">
        <div className="absolute inset-2.5 border border-[#C59B43]/35 pointer-events-none" />
        {['top-2.5 left-2.5 border-t-2 border-l-2', 'top-2.5 right-2.5 border-t-2 border-r-2', 'bottom-2.5 left-2.5 border-b-2 border-l-2', 'bottom-2.5 right-2.5 border-b-2 border-r-2'].map(c =>
          <div key={c} className={`absolute ${c} w-3 h-3 border-[#9E7324]`} />)}
        <div className="relative flex flex-col items-center text-[#3A2507]" style={SERIF}>
          {photo
            ? <img src={photo} alt={names.join(' & ')} className="w-44 aspect-[3/4] object-cover rounded-t-full border border-[#C59B43] p-1.5 mb-6" />
            : <span className="size-13 rounded-full border border-[#C59B43]/50 bg-amber-50 flex items-center justify-center mb-6"><Sun size={20} className="text-[#9E7324]" /></span>}
          <p className="text-[19px] italic font-medium text-[#7A5110]">{top}</p>
          <h1 className={`mt-3 font-medium leading-[1.04] [overflow-wrap:anywhere] ${long ? 'text-[42px]' : 'text-[58px]'}`}>
            {names.map((n, i) => <span key={i} className="block">{i > 0 && <span className="block italic text-[0.6em] text-[#8F6319]">&amp;</span>}{n}</span>)}
          </h1>
          <Flourish className="w-56 my-6" />
          <p className="max-w-xs text-[21px] italic font-medium leading-relaxed text-pretty">
            {wedding ? `cordially invite you to celebrate their ${(occasion || 'wedding').toLowerCase()}` : 'It would be a joy to celebrate with you'}
          </p>
          <dl className="w-full mt-8 border-y border-[#C59B43]/35 divide-y divide-[#C59B43]/25">
            {facts.map(f => (
              <div key={f.k} className="py-4">
                <dt className="text-[17px] text-[#7A5110] font-medium">{f.k}</dt>
                <dd className="text-[25px] leading-tight font-semibold lining-nums [overflow-wrap:anywhere]">{f.v}{f.s && <span className="block text-[18px] font-medium">{f.s}</span>}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 w-full max-w-xs flex flex-col gap-3 text-[18px] font-semibold">
            {onAccept && <button type="button" onClick={onAccept} className="min-h-13 bg-[#4A2E04] hover:bg-[#5E3B07] text-amber-100 border border-[#DFBE6F]/45 transition-colors cursor-pointer">Accept the invitation</button>}
            {onFestivities && <button type="button" onClick={onFestivities} className="min-h-13 bg-white/70 hover:bg-white border border-[#C59B43]/60 transition-colors cursor-pointer">See the festivities</button>}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------- The customer's schedule as cards ---------- */
export const scheduleIcon = (title: string) => /lunch|dinner|feast|banquet|sadya|food|breakfast|tea/i.test(title) ? Utensils : /music|sangeet|dance|dj|reception|party|cocktail/i.test(title) ? Music : Sparkles;
// "10:30 AM - Ceremony, 12:30 PM - Lunch" or one line each, also "10 AM: Baraat". Other text stays as written.
export const parseSchedule = (schedule: string) => schedule.split(/\n|,(?=\s*\d)/).map(s => s.trim()).filter(Boolean).map(line => {
    const m = line.match(/^(\d{1,2}(?:[:.]\d{2})?\s*(?:[ap]\.?m\.?)?)\s*[-–—:]\s*(.+)$/i);
    return m ? { time: m[1].trim(), title: m[2] } : { time: '', title: line };
  });

export const PalaceFestivities = ({ schedule }: { schedule: string }) => {
  const items = parseSchedule(schedule);
  return (
    <ul className="space-y-3" style={SERIF}>
      {items.map((x, i) => {
        const Icon = scheduleIcon(x.title);
        return (
          <li key={i} className="flex items-center gap-4 text-left bg-white/70 border border-[#C59B43]/40 p-4">
            <span className="shrink-0 size-11 rounded-full bg-amber-50 border border-[#C59B43]/40 flex items-center justify-center"><Icon size={19} className="text-[#8F6319]" /></span>
            <span className="min-w-0">
              {x.time && <span className="block text-[17px] font-semibold text-[#7A5110] lining-nums">{x.time}</span>}
              <span className="block text-[23px] leading-tight font-semibold text-[#3A2507] [overflow-wrap:anywhere]">{x.title}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
};
