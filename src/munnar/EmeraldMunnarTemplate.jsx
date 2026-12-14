import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react'; // Framer Motion's current package name
import { ArrowDown, Check, Clock, MapPin, Minus, Plus, Volume2, VolumeX } from 'lucide-react';
import TeaHillsCanvas from './TeaHillsCanvas';
import { createAmbient } from './ambient';

// "Emerald Munnar": sunrise over misty tea hills. Everything about the couple comes from `data`;
// a field that is missing or empty is left out of the page.
// Colours: dark #0B2E26, gold #D4AF37, light #FAF8F3. #8A6A12 is the gold for small text on the light colour.

const SERIF = { fontFamily: '"Cormorant Garamond", "Noto Serif Malayalam", Georgia, serif' };
const LABEL = 'uppercase tracking-[0.28em] text-[11px] font-semibold';
const DARK_BUTTON = 'inline-flex items-center justify-center gap-2 min-h-12 rounded-full px-8 bg-[#0B2E26] text-[#FAF8F3] uppercase tracking-[0.2em] text-[12px] font-semibold shadow-[0_14px_30px_rgba(11,46,38,.3)] transition hover:brightness-125 active:translate-y-px disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]';
const FIELD = 'w-full bg-transparent border-0 border-b border-[#0B2E26]/30 py-2 text-[19px] text-[#0B2E26] outline-none focus:border-[#D4AF37]';
// Cream mist that starts just above the lettering, so the names are readable and the hills stay green above them.
const VEIL = 'before:content-[""] before:absolute before:-z-10 before:inset-x-0 before:-top-20 before:-bottom-px before:bg-[linear-gradient(transparent,rgba(250,248,243,.8)_84px,rgba(250,248,243,.93)_50%,#FAF8F3_88%)]';
const BISMILLAH = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

const text = v => (v === null || v === undefined ? '' : String(v).trim());
const two = n => String(n).padStart(2, '0');
// First letters of the first and last word; whole letters in any script (Malayalam vowel signs stay attached).
const letters = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const firstLetter = word => (letters ? [...letters.segment(word)][0]?.segment : [...word][0]) || '';
const initialsOf = name => {
  const words = text(name).split(/\s+/).filter(Boolean);
  return (firstLetter(words[0] || '') + (words.length > 1 ? firstLetter(words[words.length - 1]) : '')).toUpperCase();
};
const when = time => {
  const d = new Date(time);
  return isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
};

const Reveal = ({ children, className = '', delay = 0 }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>
    {children}
  </motion.div>
);

// A tea sprig between two gold lines.
const Ornament = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 text-[#D4AF37] ${className}`} aria-hidden="true">
    <span className="h-px w-14 bg-gradient-to-r from-transparent to-current" />
    <svg width="34" height="30" viewBox="0 0 34 30" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 29V13" /><path d="M17 15c-4-4-4-9 0-14 4 5 4 10 0 14Z" /><path d="M17 22C11 22 6 18 4 11c7 0 12 4 13 11Z" /><path d="M17 22c6 0 11-4 13-11-7 0-12 4-13 11Z" />
    </svg>
    <span className="h-px w-14 bg-gradient-to-l from-transparent to-current" />
  </div>
);

const Names = ({ names }) => (
  <span className="block uppercase tracking-[0.18em] pl-[0.18em] leading-[1.15] font-medium [overflow-wrap:anywhere]">
    {names.map((n, i) => (
      <span key={i} className="block">
        {i > 0 && <span className="block normal-case tracking-normal italic text-[0.62em] text-[#8A6A12] my-1">with</span>}
        <span className="block">{n}</span>
      </span>
    ))}
  </span>
);

/* ---------- Music: the invitation's own song, or the soft pad ---------- */
const useSound = src => {
  const player = useRef(null);
  const resume = useRef(false);
  const [on, setOn] = useState(false);

  const play = useCallback(async () => {
    try {
      if (!player.current) {
        if (src) {
          const a = new Audio(src); a.loop = true; a.volume = 0.7;
          player.current = { play: () => a.play(), pause: () => a.pause(), close: () => { a.pause(); a.removeAttribute('src'); a.load(); } };
        } else player.current = createAmbient();
      }
      if (!player.current) return;
      await player.current.play();
      setOn(true);
    } catch { setOn(false); }
  }, [src]);
  const pause = useCallback(() => { player.current?.pause(); setOn(false); }, []);

  useEffect(() => () => { player.current?.close(); player.current = null; setOn(false); }, [src]);
  useEffect(() => { // quiet while the guest is in another app or tab
    const change = () => {
      if (document.hidden) { if (on) { resume.current = true; pause(); } }
      else if (resume.current) { resume.current = false; play(); }
    };
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, [on, pause, play]);
  return { on, play, pause };
};

/* ---------- Countdown ---------- */
const Countdown = ({ iso }) => {
  const target = iso ? new Date(iso).getTime() : NaN;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    if (isNaN(target) || Date.now() >= target) return undefined;
    const id = setInterval(() => { setNow(Date.now()); if (Date.now() >= target) clearInterval(id); }, 1000);
    return () => clearInterval(id);
  }, [target]);
  if (isNaN(target)) return null;
  const left = Math.max(0, target - now);
  if (!left) return <p className="mt-12 text-[26px] italic text-[#D4AF37]">The celebration has begun</p>;
  const cells = [[Math.floor(left / 864e5), 'Days'], [Math.floor(left / 36e5) % 24, 'Hours'], [Math.floor(left / 6e4) % 60, 'Mins'], [Math.floor(left / 1e3) % 60, 'Secs']];
  return (
    <div className="mt-12" role="timer" aria-label={`${cells[0][0]} days to go`}>
      <p className={`${LABEL} text-[#D4AF37]`}>Counting down to the day</p>
      <div className="mt-5 grid grid-cols-4">
        {cells.map(([n, l], i) => (
          <div key={l} className={i ? 'border-l border-[#D4AF37]/30' : ''}>
            <p className="text-[40px] md:text-[54px] leading-none font-medium tabular-nums lining-nums">{two(n)}</p>
            <p className="mt-2 uppercase tracking-[0.2em] text-[11px] text-[#FAF8F3]/75">{l}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- Guestbook ---------- */
const Guestbook = ({ initialWishes, onWishSubmit, note }) => {
  const id = useId();
  const [wishes, setWishes] = useState([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState('idle');
  // Wishes from the app plus the ones written here; a wish that arrives both ways is shown once.
  const all = useMemo(() => {
    const given = initialWishes || [], ids = new Set(given.map(w => w.id).filter(Boolean));
    return [...wishes.filter(w => !ids.has(w.id)), ...given];
  }, [initialWishes, wishes]);

  const submit = async e => {
    e.preventDefault();
    const wish = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: name.trim(), message: message.trim(), timestamp: new Date().toISOString() };
    if (!wish.name || !wish.message || state === 'sending') return;
    setState('sending');
    try {
      const savedId = await onWishSubmit?.(wish); // the app may answer with its own id
      setWishes(list => [{ ...wish, id: savedId || wish.id }, ...list]);
      setMessage(''); setState('idle');
    } catch { setState('error'); }
  };

  return (
    <section className="px-6 py-20">
      <div className="max-w-xl mx-auto">
        <Reveal className="text-center"><h2 className="text-[34px] md:text-[44px] leading-tight font-medium">Leave them <em>a blessing</em></h2></Reveal>
        <form onSubmit={submit} className="mt-10 space-y-6">
          <div>
            <label htmlFor={`${id}n`} className={LABEL}>Your name</label>
            <input id={`${id}n`} className={FIELD} required maxLength={60} autoComplete="name" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <label htmlFor={`${id}m`} className={LABEL}>Your message</label>
            <textarea id={`${id}m`} dir="auto" rows={3} className={`${FIELD} resize-y`} required maxLength={500} value={message} onChange={e => setMessage(e.target.value)} />
          </div>
          {state === 'error' && <p role="alert" className="text-center text-[17px] text-[#9b2c2c]">Your message was not sent. Check your connection and try again.</p>}
          <div className="text-center"><button className={DARK_BUTTON} disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send message'}</button></div>
          {note && <p className="text-center text-[16px] italic text-[#0B2E26]/75">{note}</p>}
        </form>
        {all.length === 0
          ? <p className="mt-10 text-center italic text-[19px] text-[#0B2E26]/75">No messages yet. Yours can be the first.</p>
          : (
            <ul className="mt-10 divide-y divide-[#0B2E26]/15 border-y border-[#0B2E26]/15" aria-live="polite">
              <AnimatePresence initial={false}>
                {all.map((w, i) => (
                  <motion.li key={w.id || i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.45 }} className="overflow-hidden">
                    <div className="flex gap-4 py-5 px-1">
                      <span aria-hidden="true" className="shrink-0 size-11 rounded-full bg-[#0B2E26] text-[#D4AF37] flex items-center justify-center text-[14px] leading-none font-semibold">{initialsOf(w.name)}</span>
                      <div className="min-w-0">
                        <p dir="auto" className="text-[19px] font-semibold leading-snug [overflow-wrap:anywhere]">{w.name}</p>
                        <p className="text-[15px] text-[#0B2E26]/75 lining-nums">{when(w.timestamp)}</p>
                        <p dir="auto" className="mt-1 text-[18px] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{w.message}</p>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
      </div>
    </section>
  );
};

/* ---------- RSVP ---------- */
const STEP = 'size-12 rounded-full border border-[#D4AF37] flex items-center justify-center text-[#D4AF37] disabled:opacity-35 hover:bg-[#D4AF37]/10 transition-colors';
const Rsvp = ({ onRsvpSubmit, maxGuests, note }) => {
  const id = useId();
  const [name, setName] = useState('');
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [state, setState] = useState('idle');
  const submit = async e => {
    e.preventDefault();
    if (!name.trim() || state === 'sending') return;
    setState('sending');
    try {
      await onRsvpSubmit?.({ name: name.trim(), attending, guestCount: attending ? guestCount : 0, submittedAt: new Date().toISOString() });
      setSubmitted(true); setState('idle');
    } catch { setState('error'); }
  };
  return (
    <section className="px-6 py-20 bg-[#0B2E26] text-[#FAF8F3]">
      <div className="max-w-md mx-auto text-center">
        <h2 className="text-[34px] md:text-[44px] leading-tight font-medium">Will you <em>be there?</em></h2>
        <AnimatePresence mode="wait" initial={false}>
          {submitted ? (
            <motion.div key="done" role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-10">
              <span className="mx-auto size-16 rounded-full border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center"><Check size={28} /></span>
              <p dir="auto" className="mt-5 text-[28px] leading-tight [overflow-wrap:anywhere]">Thank you, {name.trim()}</p>
              <p className="mt-2 text-[19px] italic text-[#FAF8F3]/80">
                {attending ? `We have kept ${guestCount === 1 ? 'a place' : `${guestCount} places`} for you.` : 'We will miss you on the day.'}
              </p>
              {note && <p className="mt-4 text-[16px] text-[#FAF8F3]/75">{note}</p>}
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mt-10 space-y-8 text-left">
              <div>
                <label htmlFor={`${id}n`} className={`${LABEL} text-[#D4AF37]`}>Your name</label>
                <input id={`${id}n`} required maxLength={60} autoComplete="name" value={name} onChange={e => setName(e.target.value)}
                  className="w-full bg-transparent border-0 border-b border-[#FAF8F3]/40 py-2 text-[19px] text-[#FAF8F3] outline-none focus:border-[#D4AF37]" />
              </div>
              <div role="group" aria-label="Will you attend?" className="grid grid-cols-2 gap-3">
                {[[true, 'Joyfully accept'], [false, 'Sadly decline']].map(([v, l]) => (
                  <button key={l} type="button" aria-pressed={attending === v} onClick={() => setAttending(v)}
                    className={`min-h-13 rounded-full border border-[#D4AF37] px-2 text-[18px] transition-colors ${attending === v ? 'bg-[#D4AF37] text-[#0B2E26] font-semibold' : 'hover:bg-[#D4AF37]/10'}`}>{l}</button>
                ))}
              </div>
              {attending && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[19px]" id={`${id}g`}>How many of you?</span>
                  <div className="flex items-center gap-3" role="group" aria-labelledby={`${id}g`}>
                    <button type="button" className={STEP} aria-label="One guest fewer" disabled={guestCount <= 1} onClick={() => setGuestCount(n => Math.max(1, n - 1))}><Minus size={18} /></button>
                    <output className="w-8 text-center text-[28px] tabular-nums lining-nums">{guestCount}</output>
                    <button type="button" className={STEP} aria-label="One more guest" disabled={guestCount >= maxGuests} onClick={() => setGuestCount(n => Math.min(maxGuests, n + 1))}><Plus size={18} /></button>
                  </div>
                </div>
              )}
              {state === 'error' && <p role="alert" className="text-center text-[17px] text-[#ffc9c0]">Your reply was not sent. Check your connection and try again.</p>}
              <button disabled={state === 'sending'} className="w-full min-h-13 rounded-full bg-[#D4AF37] text-[#0B2E26] uppercase tracking-[0.2em] text-[13px] font-bold hover:brightness-110 transition disabled:opacity-60">
                {state === 'sending' ? 'Sending' : 'Send my reply'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

/* ---------- The invitation ---------- */
/**
 * @typedef {{ id?: string, name: string, message: string, timestamp?: string | number }} Wish
 * @typedef {Partial<Record<'brideName'|'groomName'|'eventDay'|'eventDate'|'eventMonth'|'eventYear'|'eventTime'|'isoTimestamp'|'quoteText'|'quoteAuthor'|'invitationBody'|'venueName'|'venueAddress'|'mapsUrl'|'brideFamilyTitle'|'brideFamilyDetails'|'groomFamilyTitle'|'groomFamilyDetails'|'couplePhoto', string>> & { showTopCalligraphy?: boolean }} InvitationData
 * @param {{
 *   data?: InvitationData,
 *   initialWishes?: Wish[],
 *   onWishSubmit?: (wish: Wish) => void | string | Promise<void | string>,
 *   onRsvpSubmit?: (payload: { name: string, attending: boolean, guestCount: number, submittedAt: string }) => void | Promise<void>,
 *   audioSrc?: string, showMusic?: boolean, showRsvp?: boolean, showGuestbook?: boolean, maxGuests?: number,
 *   wishNote?: string, rsvpNote?: string,
 * }} props `audioSrc`: the couple's song; without it a soft pad plays.
 */
export default function EmeraldMunnarTemplate({
  data, initialWishes, onWishSubmit, onRsvpSubmit, audioSrc = '', showMusic = true, showRsvp = true, showGuestbook = true, maxGuests = 10, wishNote = '', rsvpNote = '',
}) {
  const d = data || {};
  const [isOpen, setIsOpen] = useState(false);
  const sound = useSound(audioSrc);
  const root = useRef(null);
  const next = useRef(null);

  // The page (or the panel it is shown in) stays still until the cover is opened.
  useEffect(() => {
    if (isOpen) return undefined;
    const targets = [document.body, root.current?.parentElement?.closest('.overflow-y-auto')].filter(Boolean);
    const before = targets.map(el => el.style.overflow);
    targets.forEach(el => { el.style.overflow = 'hidden'; });
    return () => targets.forEach((el, i) => { el.style.overflow = before[i]; });
  }, [isOpen]);

  const open = () => { if (showMusic) sound.play(); setIsOpen(true); };

  const names = [text(d.brideName), text(d.groomName)].filter(Boolean);
  const shown = names.length ? names : ['Our Wedding'];
  const long = Math.max(...shown.map(n => n.length)) > 10;
  const day = [text(d.eventDate), text(d.eventMonth), text(d.eventYear)].filter(Boolean).join(' ');
  const dateText = [text(d.eventDay), day].filter(Boolean).join(' · ') || 'Date to be announced';
  const grid = [[d.eventDate, 'Date'], [text(d.eventMonth).slice(0, 3), 'Month'], [d.eventYear, 'Year'], [d.eventTime, 'Time']].map(([v, l]) => [text(v), l]).filter(([v]) => v);
  const maps = /^https?:\/\//i.test(text(d.mapsUrl)) ? text(d.mapsUrl) : '';
  const families = [[d.brideFamilyTitle, d.brideFamilyDetails], [d.groomFamilyTitle, d.groomFamilyDetails]].map(f => f.map(text)).filter(([t, b]) => t || b);
  const nameSize = long ? 'text-[clamp(21px,6.6vw,42px)]' : 'text-[clamp(30px,9.6vw,56px)]';
  const rise = delay => ({ initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, delay, ease: [0.22, 1, 0.36, 1] } });

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className="relative w-full bg-[#FAF8F3] text-[#0B2E26] text-[18px]" style={SERIF}>

        {/* Hero. The same living hills are behind the cover, so opening it never cuts the picture. */}
        <section className="relative overflow-hidden h-[var(--nk-h,100dvh)] min-h-[560px]">
          <TeaHillsCanvas isOpen={isOpen} className="absolute inset-0 w-full h-full" />
          {isOpen && (
            <div className={`absolute isolate inset-x-0 bottom-0 px-6 pb-[calc(28px+env(safe-area-inset-bottom))] text-center ${VEIL}`}>
              <motion.p {...rise(0.5)} className={LABEL}>The wedding of</motion.p>
              <motion.h1 {...rise(0.7)} className={`mt-4 ${nameSize}`}><Names names={shown} /></motion.h1>
              <motion.p {...rise(0.95)} className="mt-4 text-[20px] font-semibold lining-nums">{dateText}</motion.p>
              <motion.div {...rise(1.2)}>
                <button type="button" aria-label="Scroll to the invitation" onClick={() => next.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="mt-5 size-12 rounded-full bg-[#0B2E26] text-[#D4AF37] inline-flex items-center justify-center shadow-lg hover:brightness-125 transition">
                  <motion.span animate={{ y: [0, 4, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}><ArrowDown size={20} /></motion.span>
                </button>
              </motion.div>
            </div>
          )}
        </section>

        {/* Cover */}
        <AnimatePresence>
          {!isOpen && (
            <motion.div key="cover" className="fixed inset-0 z-40 overflow-y-auto" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.9, ease: 'easeInOut' }}>
              <div className="min-h-full flex flex-col justify-between text-center pt-[calc(44px+env(safe-area-inset-top))]">
                <motion.div {...rise(0.2)}>
                  {d.showTopCalligraphy && <p dir="rtl" lang="ar" className="text-[30px] leading-[1.7] whitespace-nowrap" style={{ fontFamily: '"Amiri", serif' }}>{BISMILLAH}</p>}
                  <p className={`${LABEL} mt-3`}>Wedding invitation</p>
                </motion.div>
                <div className={`relative isolate mt-32 px-6 pb-[calc(40px+env(safe-area-inset-bottom))] ${VEIL}`}>
                  <motion.div {...rise(0.45)} className={nameSize}><Names names={shown} /></motion.div>
                  <motion.div {...rise(0.65)}>
                    <Ornament className="my-4" />
                    <p className="text-[20px] font-semibold lining-nums">{dateText}</p>
                    <button type="button" data-open-invite onClick={open} className={`${DARK_BUTTON} mt-6`}>Open invitation</button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isOpen && showMusic && (
          <motion.button type="button" {...rise(1)} onClick={sound.on ? sound.pause : sound.play} aria-label={sound.on ? 'Mute music' : 'Play music'}
            className="fixed z-30 right-4 top-[calc(16px+env(safe-area-inset-top))] size-12 rounded-full bg-[#0B2E26] text-[#D4AF37] border border-[#D4AF37]/60 flex items-center justify-center shadow-lg">
            {sound.on ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </motion.button>
        )}

        {/* Nothing below can be reached until the cover is opened. */}
        <div inert={!isOpen}>
          {/* Blessing and countdown */}
          <section ref={next} className="px-6 py-20 bg-[#0B2E26] text-[#FAF8F3] text-center bg-[radial-gradient(ellipse_at_70%_0%,rgba(212,175,55,.2),transparent_55%)]">
            <div className="max-w-xl mx-auto">
              <Ornament />
              {text(d.quoteText) && (
                <Reveal className="mt-8">
                  <blockquote dir="auto" className="text-[23px] md:text-[28px] leading-[1.45] italic text-pretty whitespace-pre-line">{text(d.quoteText)}</blockquote>
                  {text(d.quoteAuthor) && <p className="mt-4 text-[17px] text-[#D4AF37] lining-nums">{text(d.quoteAuthor)}</p>}
                </Reveal>
              )}
              {grid.length > 0 && (
                <Reveal className="mt-10 flex gap-2.5">
                  {grid.map(([v, l]) => (
                    <div key={l} className="flex-1 min-w-0 rounded-xl border border-[#FAF8F3]/20 bg-[#FAF8F3]/10 backdrop-blur-md py-4 px-1">
                      <p className={`${v.length > 4 ? 'text-[16px]' : 'text-[26px]'} h-8 flex items-center justify-center font-semibold lining-nums whitespace-nowrap`}>{v}</p>
                      <p className="mt-1 uppercase tracking-[0.16em] text-[11px] text-[#FAF8F3]/75">{l}</p>
                    </div>
                  ))}
                </Reveal>
              )}
              <Countdown iso={text(d.isoTimestamp)} />
            </div>
          </section>

          {/* Celebration */}
          <section className="px-6 py-20">
            <div className="max-w-xl mx-auto text-center">
              <Reveal><h2 className="text-[34px] md:text-[44px] leading-tight font-medium">One day, <em>one joy shared</em></h2></Reveal>
              {text(d.couplePhoto) && <Reveal className="mt-8"><img src={text(d.couplePhoto)} alt={shown.join(' with ')} loading="lazy" className="mx-auto w-60 aspect-[3/4] object-cover rounded-t-full border border-[#D4AF37] p-1.5" /></Reveal>}
              {text(d.invitationBody) && <Reveal><p dir="auto" className="mt-6 text-[20px] leading-relaxed text-pretty whitespace-pre-line">{text(d.invitationBody)}</p></Reveal>}
              <Reveal className="mt-10 border border-[#D4AF37] p-1.5">
                <div className="border border-[#D4AF37]/50 px-5 py-9">
                  <h3 className="uppercase tracking-[0.14em] text-[15px] font-bold lining-nums"><span className="text-[#8A6A12]">01</span> — Wedding ceremony</h3>
                  <p className="mt-2 italic text-[19px] lining-nums">{dateText}</p>
                  <dl className="mt-7 space-y-6">
                    <div>
                      <dt><Clock size={20} className="mx-auto text-[#8A6A12]" aria-hidden="true" /><span className="sr-only">Time</span></dt>
                      <dd className="mt-2 text-[24px] font-semibold lining-nums">{text(d.eventTime) || 'Time to be announced'}</dd>
                    </div>
                    <div>
                      <dt><MapPin size={20} className="mx-auto text-[#8A6A12]" aria-hidden="true" /><span className="sr-only">Venue</span></dt>
                      <dd className="mt-2 [overflow-wrap:anywhere]">
                        <span dir="auto" className="block text-[24px] leading-tight font-semibold">{text(d.venueName) || 'Venue to be announced'}</span>
                        {text(d.venueAddress) && <span dir="auto" className="block mt-1 text-[18px] whitespace-pre-line">{text(d.venueAddress)}</span>}
                      </dd>
                    </div>
                  </dl>
                  {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className={`${DARK_BUTTON} mt-8`}>View on map</a>}
                </div>
              </Reveal>
            </div>
          </section>

          {/* Families */}
          {families.length > 0 && (
            <section className="px-4 pb-20">
              <div className="max-w-2xl mx-auto">
                <Reveal className="text-center"><h2 className="uppercase tracking-[0.2em] text-[17px] md:text-[21px] font-bold">Two families, one bond</h2></Reveal>
                <div className={`mt-8 grid gap-3 md:gap-5 ${families.length > 1 ? 'grid-cols-2' : 'max-w-xs mx-auto'}`}>
                  {families.map(([title, details], i) => (
                    <Reveal key={i} delay={i * 0.12} className="h-full bg-[#0B2E26] text-[#FAF8F3] p-2">
                      <div className="h-full border border-[#D4AF37] px-2.5 md:px-6 py-8 md:py-10 text-center">
                        {title && <h3 dir="auto" className="text-[21px] md:text-[26px] leading-tight text-[#D4AF37] font-semibold [overflow-wrap:anywhere]">{title}</h3>}
                        {details && <p dir="auto" className="mt-3 text-[17px] md:text-[19px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{details}</p>}
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          )}

          {showGuestbook && <Guestbook initialWishes={initialWishes} onWishSubmit={onWishSubmit} note={wishNote} />}
          {showRsvp && <Rsvp onRsvpSubmit={onRsvpSubmit} maxGuests={maxGuests} note={rsvpNote} />}

          <footer className="px-6 pt-12 pb-[calc(48px+env(safe-area-inset-bottom))] text-center">
            <Ornament />
            <p className="mt-5 text-[24px] [overflow-wrap:anywhere]">{shown.join(' & ')}</p>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}
