import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import './silkbow.css';

// "Silk Bow": lilac silk tied with a satin bow. The guest unties the bow, the silk falls away,
// and the page continues as a booklet that opens, a calendar with a hopping heart, hand-fans
// that unfold for each celebration, hanging photo frames, bangles, the venue and the reply card.
// One design, three faiths: the blessing, the couple artwork and the default celebrations change.

export type Faith = 'hindu' | 'nikah' | 'christian';

type EventLike = {
  brideName: string; groomName: string; brideParents: string; groomParents: string;
  date: string; time: string; location: string; bannerImage: string; musicUrl: string;
  schedule?: string; memoriesPhotos?: string[]; sharingHappiness?: string;
};

const FAITH: Record<Faith, { bless: ReactNode; blessFont: string; hero: string; events: { name: string; day: number; time: string; note: string }[]; verse: string }> = {
  hindu: {
    bless: '॥ शुभ विवाह ॥', blessFont: '"Tiro Devanagari Hindi", serif', hero: '/silkbow/hero-hindu.webp',
    events: [
      { name: 'Mehendi', day: -2, time: '4:00 PM', note: 'An afternoon of henna, music and laughter' },
      { name: 'Haldi', day: -1, time: '10:00 AM', note: 'Turmeric, marigolds and blessings' },
      { name: 'Sangeet', day: -1, time: '7:00 PM', note: 'A night of song and dance' },
      { name: 'Pheras', day: 0, time: '', note: 'Seven vows around the sacred fire' },
    ],
    verse: 'Together, may we walk the seven steps of a lifetime.',
  },
  nikah: {
    bless: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ', blessFont: 'Amiri, serif', hero: '/silkbow/hero-nikah.webp',
    events: [
      { name: 'Mehendi', day: -1, time: '6:00 PM', note: 'An evening of henna and song' },
      { name: 'Nikah', day: 0, time: '', note: 'The sacred union of two hearts' },
      { name: 'Walima', day: 1, time: '7:00 PM', note: 'Dinner with family and friends' },
    ],
    verse: 'And He placed between you affection and mercy. (Qur’an 30:21)',
  },
  christian: {
    bless: 'What God has joined together', blessFont: '"Cormorant Garamond", serif', hero: '/silkbow/hero-christian.webp',
    events: [
      { name: 'Holy Matrimony', day: 0, time: '', note: 'Please join us as we exchange our vows' },
      { name: 'Reception', day: 0, time: '6:00 PM', note: 'Dinner, cake and dancing' },
    ],
    verse: 'Love is patient, love is kind. (1 Corinthians 13:4)',
  },
};

// Each celebration's fan, in turn.
const FAN_COLOURS = ['#7fbfae', '#e3b540', '#a277c9', '#d77fa6', '#8fa8de', '#e39a6b'];

const TZ = 'Asia/Kolkata';
const parseDate = (d: string) => (d ? new Date(`${d}T12:00:00+05:30`) : null);
const fmt = (d: Date | null, o: Intl.DateTimeFormatOptions) => (d ? d.toLocaleDateString('en-GB', { timeZone: TZ, ...o }) : '');
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 864e5);
// Dates are held at noon in India, so the UTC day is the same day.
const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');
const time12 = (t: string) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  if (isNaN(h)) return t;
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
const initial = (s: string) => (s.trim()[0] || '').toUpperCase();

// Adds `in` to an element the first time it scrolls into view.
function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

const Reveal = ({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => {
  const [ref, seen] = useInView<HTMLDivElement>(0.2);
  return <div ref={ref} className={`sb-rise ${seen ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
};

// ---------- The satin bow ----------
const Bow = ({ untie }: { untie: boolean }) => (
  <svg viewBox="0 0 200 150" className={`sb-bow ${untie ? 'untie' : ''}`} aria-hidden>
    <defs>
      <linearGradient id="sbSatin" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c9a2e6" /><stop offset=".45" stopColor="#9a64c8" /><stop offset=".7" stopColor="#b98ad9" /><stop offset="1" stopColor="#7d48ad" />
      </linearGradient>
      <linearGradient id="sbSatin2" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c9a2e6" /><stop offset=".45" stopColor="#9a64c8" /><stop offset=".7" stopColor="#b98ad9" /><stop offset="1" stopColor="#7d48ad" />
      </linearGradient>
    </defs>
    <g className="sb-tail l"><path d="M92 78 C 80 100, 66 122, 58 146 L 76 140 L 84 150 C 88 124, 96 100, 100 82 Z" fill="url(#sbSatin)" /></g>
    <g className="sb-tail r"><path d="M108 78 C 120 100, 134 122, 142 146 L 124 140 L 116 150 C 112 124, 104 100, 100 82 Z" fill="url(#sbSatin2)" /></g>
    <g className="sb-loop l"><path d="M98 70 C 70 30, 18 24, 14 56 C 10 88, 62 96, 98 78 Z" fill="url(#sbSatin)" /><path d="M96 72 C 72 46, 34 40, 30 58" fill="none" stroke="#e7d2f6" strokeWidth="2.2" opacity=".7" /></g>
    <g className="sb-loop r"><path d="M102 70 C 130 30, 182 24, 186 56 C 190 88, 138 96, 102 78 Z" fill="url(#sbSatin2)" /><path d="M104 72 C 128 46, 166 40, 170 58" fill="none" stroke="#e7d2f6" strokeWidth="2.2" opacity=".7" /></g>
    <g className="sb-knot"><ellipse cx="100" cy="74" rx="14" ry="16" fill="#8a52bb" /><ellipse cx="96" cy="70" rx="5" ry="7" fill="#d9bdf0" opacity=".55" /><circle cx="100" cy="92" r="3.2" fill="#fff8ef" /><circle cx="100" cy="100" r="2.4" fill="#fff8ef" /></g>
  </svg>
);

// ---------- Cover: tap the bow, the ribbon falls away, the silk drops ----------
function Cover({ faith, names, date, onOpen }: { faith: Faith; names: [string, string]; date: string; onOpen: () => void }) {
  const [stage, setStage] = useState<'tied' | 'untie' | 'drop' | 'gone'>('tied');
  const f = FAITH[faith];
  useEffect(() => {
    if (stage === 'untie') { const t = setTimeout(() => setStage('drop'), 1250); return () => clearTimeout(t); }
    if (stage === 'drop') { const t = setTimeout(() => setStage('gone'), 1500); return () => clearTimeout(t); }
  }, [stage]);
  useEffect(() => {
    document.body.style.overflow = stage === 'gone' ? '' : 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [stage]);
  if (stage === 'gone') return null;
  const open = () => { if (stage !== 'tied') return; setStage('untie'); onOpen(); };
  return (
    <div className={`sb-cover ${stage}`} onClick={open} role="button" aria-label="Tap the bow to open the invitation" tabIndex={0} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && open()}>
      <div className="sb-silk" style={{ backgroundImage: 'url(/silkbow/silk.webp)' }}>
        <div className="sb-cover-text">
          <p className="sb-bless dark" style={{ fontFamily: f.blessFont }}>{f.bless}</p>
          <h1 className="sb-names dark"><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></h1>
          {date && <p className="sb-caps plum">{date}</p>}
        </div>
        <div className="sb-ribbon l" /><div className="sb-ribbon r" />
        <Bow untie={stage !== 'tied'} />
        <p className="sb-hint">Tap the bow</p>
      </div>
    </div>
  );
}

// ---------- The booklet that opens like a book ----------
function Booklet({ faith, e }: { faith: Faith; e: EventLike }) {
  const [open, setOpen] = useState(false);
  const petals = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: (i * 37) % 100, d: (i * 53) % 900, r: (i * 71) % 360 })), []);
  return (
    <section className="sb-sec">
      <Reveal><h2 className="sb-h2">Our <em>invitation</em></h2></Reveal>
      <Reveal delay={150}>
        <div className={`sb-book ${open ? 'open' : ''}`}>
          <div className="sb-page">
            <p className="sb-small">Dear family and friends,</p>
            <p className="sb-body">{FAITH[faith].verse}</p>
            <p className="sb-body">With joy in our hearts, we invite you to celebrate our wedding with us and bless us as we begin our life together.</p>
            <div className="sb-couple">
              <div><p className="sb-script">{e.groomName || 'Groom'}</p>{e.groomParents && <p className="sb-small">Son of<br />{e.groomParents}</p>}</div>
              <i className="sb-amp">&amp;</i>
              <div><p className="sb-script">{e.brideName || 'Bride'}</p>{e.brideParents && <p className="sb-small">Daughter of<br />{e.brideParents}</p>}</div>
            </div>
            <p className="sb-small" style={{ marginTop: 14 }}>With love,</p>
            <p className="sb-script sm">Both our families</p>
          </div>
          <button className="sb-lid" onClick={() => setOpen(true)} aria-label="Open the invitation" style={{ backgroundImage: 'url(/silkbow/booklet.webp)' }}>
            <span className="sb-clasp"><span /></span>
            <span className="sb-lid-back" />
          </button>
          {open && <div className="sb-petals" aria-hidden>{petals.map((p, i) => <i key={i} style={{ left: `${p.x}%`, animationDelay: `${p.d}ms`, ['--r' as string]: `${p.r}deg` } as CSSProperties} />)}</div>}
        </div>
      </Reveal>
      {!open && <p className="sb-hint dark">Tap to open</p>}
    </section>
  );
}

// ---------- Save the date: a heart hops across the month and lands on the day ----------
function SaveTheDate({ date, names, time }: { date: Date | null; names: [string, string]; time: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.45);
  const [at, setAt] = useState(0);
  const day = date ? Number(fmt(date, { day: 'numeric' })) : 0;
  useEffect(() => {
    if (!seen || !day) return;
    let d = Math.max(1, day - 9);
    setAt(d);
    const t = setInterval(() => { d += 1; setAt(d); if (d >= day) clearInterval(t); }, 260);
    return () => clearInterval(t);
  }, [seen, day]);
  if (!date) return null;
  const y = Number(fmt(date, { year: 'numeric' })), m = Number(fmt(date, { month: 'numeric' })) - 1;
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells = [...Array(first).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)];
  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Wedding of ${names[0]} & ${names[1]}`)}&dates=${ymd(date)}/${ymd(addDays(date, 1))}`;
  return (
    <section className="sb-sec">
      <Reveal><h2 className="sb-h2">Save the <em>date</em></h2></Reveal>
      <div ref={ref} className={`sb-cal ${seen ? 'in' : ''}`}>
        <span className="sb-seal">{initial(names[0])}<i>&amp;</i>{initial(names[1])}</span>
        <p className="sb-month">{fmt(date, { month: 'long' })} <small>{y}</small></p>
        <div className="sb-grid">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(w => <b key={w}>{w}</b>)}
          {cells.map((c, i) => (
            <span key={i} className={c > 0 && c === at ? (c === day ? 'here final' : 'here') : ''}>
              {c || ''}
              {c > 0 && c === at && <svg viewBox="0 0 24 22" className="sb-heart" aria-hidden><path d="M12 21s-8.5-5.3-10.6-10.2C-.2 6.8 2.7 2 7 2c2.3 0 3.9 1.3 5 3 1.1-1.7 2.7-3 5-3 4.3 0 7.2 4.8 5.6 8.8C20.5 15.7 12 21 12 21z" /></svg>}
            </span>
          ))}
        </div>
        <p className="sb-small">{fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })}{time && ` · ${time}`}</p>
        <a className="sb-link" href={gcal} target="_blank" rel="noreferrer">Add to calendar</a>
      </div>
    </section>
  );
}

// ---------- A hand-fan that unfolds when it scrolls into view ----------
const Fan = ({ colour, open }: { colour: string; open: boolean }) => {
  const ribs = 13;
  return (
    <svg viewBox="-110 -110 220 150" className={`sb-fan ${open ? 'open' : ''}`} aria-hidden>
      {Array.from({ length: ribs }, (_, i) => {
        const a = -78 + (156 / (ribs - 1)) * i;
        return (
          <g key={i} className="sb-rib" style={{ ['--a' as string]: `${a}deg`, transitionDelay: `${Math.abs(i - 6) * 35}ms` } as CSSProperties}>
            <path d="M0 0 L-9 -96 Q0 -104 9 -96 Z" fill={colour} opacity={i % 2 ? 0.92 : 1} />
            <path d="M0 -12 L-6 -90 Q0 -96 6 -90 Z" fill="#fff" opacity=".22" />
            <circle cx="0" cy="-80" r="2.4" fill="#fff" opacity=".7" />
          </g>
        );
      })}
      <circle r="13" fill="#fff6ea" stroke={colour} strokeWidth="3" />
      <circle r="5" fill={colour} />
    </svg>
  );
};

function Celebration({ ev, colour, index }: { ev: { name: string; when: string; note: string }; colour: string; index: number }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.5);
  return (
    <div ref={ref} className={`sb-event ${seen ? 'in' : ''}`} style={{ ['--c' as string]: colour } as CSSProperties}>
      <Fan colour={colour} open={seen} />
      <span className="sb-tassel" style={{ animationDelay: `${index * 0.3}s` }} />
      <h3 className="sb-script lg">{ev.name}</h3>
      {ev.when && <p className="sb-caps dark">{ev.when}</p>}
      {ev.note && <p className="sb-body">{ev.note}</p>}
    </div>
  );
}

// ---------- Photos hanging on a line ----------
function Moments({ photos }: { photos: string[] }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.25);
  if (!photos.length) return null;
  return (
    <section className="sb-sec">
      <Reveal><h2 className="sb-h2">Little <em>moments</em></h2></Reveal>
      <div ref={ref} className={`sb-hang ${seen ? 'in' : ''}`}>
        {photos.slice(0, 6).map((p, i) => (
          <figure key={i} style={{ transitionDelay: `${i * 220}ms`, animationDelay: `${i * 0.4}s` }}>
            <span className="sb-string" />
            <img src={p} alt="" loading="lazy" />
          </figure>
        ))}
      </div>
    </section>
  );
}

// ---------- Bangles that stack one by one ----------
function WhatToWear() {
  const [ref, seen] = useInView<HTMLDivElement>(0.5);
  const cols = ['#e7a9c4', '#b48fd8', '#e8c46a', '#9fd1c2', '#d6869f'];
  return (
    <section className="sb-sec">
      <Reveal><h2 className="sb-h2">What to <em>wear</em></h2></Reveal>
      <div ref={ref} className={`sb-bangles ${seen ? 'in' : ''}`} aria-hidden>
        {cols.map((c, i) => <i key={i} style={{ borderColor: c, transitionDelay: `${i * 160}ms`, ['--x' as string]: `${(i - 2) * 9}px` } as CSSProperties} />)}
      </div>
      <Reveal><p className="sb-body">Pastels, florals and a little sparkle.<br />Come dressed for a garden celebration.</p></Reveal>
    </section>
  );
}

// ---------- Reply card ----------
function Rsvp({ inviteId, events }: { inviteId?: string | null; events: string[] }) {
  const [name, setName] = useState('');
  const [yes, setYes] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [picked, setPicked] = useState<string[]>(events);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const send = async () => {
    if (!name.trim() || yes === null) return;
    if (!inviteId) { setState('done'); return; }
    setState('sending');
    try {
      await addDoc(collection(db, 'invitations', inviteId, 'rsvps'), {
        name: name.trim(), attending: yes ? 'yes' : 'no', guests: yes ? guests : 0,
        dietary: yes && picked.length ? `Attending: ${picked.join(', ')}` : '', timestamp: Date.now(),
      });
      setState('done');
    } catch { setState('error'); }
  };
  return (
    <section className="sb-rsvp">
      <Reveal><h2 className="sb-h2 light">Your <em>reply</em></h2></Reveal>
      <Reveal delay={120}>
        <div className="sb-form">
          {state === 'done' ? (
            <p className="sb-body" style={{ textAlign: 'center' }}>Thank you{name ? `, ${name.split(' ')[0]}` : ''}! Your reply has been sent.{!inviteId && <><br /><small>(Preview: replies are saved once the invitation is shared.)</small></>}</p>
          ) : (
            <>
              <label className="sb-label">Your name<input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" /></label>
              <p className="sb-label">Will you join us?</p>
              <div className="sb-seg">
                <button className={yes === true ? 'on' : ''} onClick={() => setYes(true)}>Joyfully accept</button>
                <button className={yes === false ? 'on' : ''} onClick={() => setYes(false)}>Regretfully decline</button>
              </div>
              {yes && (
                <>
                  <p className="sb-label">Guests, including you</p>
                  <div className="sb-step">
                    <button onClick={() => setGuests(g => Math.max(1, g - 1))} aria-label="Fewer guests">−</button><b>{guests}</b><button onClick={() => setGuests(g => Math.min(10, g + 1))} aria-label="More guests">+</button>
                  </div>
                  {events.length > 1 && (
                    <>
                      <p className="sb-label">Which celebrations?</p>
                      {events.map(ev => (
                        <label key={ev} className="sb-check"><input type="checkbox" checked={picked.includes(ev)} onChange={() => setPicked(p => p.includes(ev) ? p.filter(x => x !== ev) : [...p, ev])} /> {ev}</label>
                      ))}
                    </>
                  )}
                </>
              )}
              <button className="sb-send" disabled={!name.trim() || yes === null || state === 'sending'} onClick={send}>{state === 'sending' ? 'Sending…' : 'Send reply'}</button>
              {state === 'error' && <p className="sb-small" role="alert">Could not send. Please try again.</p>}
            </>
          )}
        </div>
      </Reveal>
    </section>
  );
}

// "10:30 AM - Ceremony, 6:00 PM - Reception" -> events on the wedding day.
const fromSchedule = (s?: string) => (s || '').split(',').map(x => x.trim()).filter(Boolean).map(x => {
  const [t, ...n] = x.split(/\s+-\s+/);
  return n.length ? { name: n.join(' - '), time: t, day: 0, note: '' } : { name: x, time: '', day: 0, note: '' };
});

export default function SilkBowInvite({ faith, event: e, inviteId, showRsvp, showMusic }: { faith: Faith; event: EventLike; inviteId?: string | null; showRsvp: boolean; showMusic: boolean }) {
  const f = FAITH[faith];
  const names: [string, string] = [e.groomName || 'Groom', e.brideName || 'Bride'];
  const date = parseDate(e.date);
  const time = time12(e.time);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [venueName, ...rest] = (e.location || '').split(',').map(s => s.trim());
  const maps = e.location ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.location)}` : '';
  const own = fromSchedule(e.schedule);
  const evs = (own.length ? own : f.events).map(ev => {
    const d = date ? addDays(date, ev.day) : null;
    const t = ev.time || (ev.day === 0 ? time : '');
    return { name: ev.name, note: ev.note, when: [fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }), t].filter(Boolean).join(' · ') };
  });
  const photos = (e.memoriesPhotos?.length ? e.memoriesPhotos : [e.bannerImage]).filter(Boolean);

  // The bow is the guest's first tap, so the song can start with it.
  const start = () => { if (showMusic && audio.current) audio.current.play().catch(() => {}); };
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const on = () => setPlaying(true), off = () => setPlaying(false);
    a.addEventListener('play', on); a.addEventListener('pause', off);
    return () => { a.removeEventListener('play', on); a.removeEventListener('pause', off); };
  }, []);

  return (
    <div className="sb-root">
      <Cover faith={faith} names={names} date={fmt(date, { day: 'numeric', month: 'long', year: 'numeric' })} onOpen={start} />
      {showMusic && e.musicUrl && (
        <>
          <audio ref={audio} src={e.musicUrl} loop preload="auto" />
          <button className="sb-music" onClick={() => (playing ? audio.current?.pause() : audio.current?.play().catch(() => {}))} aria-label={playing ? 'Pause music' : 'Play music'}>
            {playing ? '❚❚' : '♪'}
          </button>
        </>
      )}

      <header className="sb-hero" style={{ backgroundImage: `url(${f.hero})` }}>
        <div className="sb-hero-text">
          <p className="sb-bless dark" style={{ fontFamily: f.blessFont }}>{f.bless}</p>
          <h1 className="sb-names dark"><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></h1>
          <p className="sb-caps dark">{[fmt(date, { day: 'numeric', month: 'long', year: 'numeric' }), rest.join(', ') || venueName].filter(Boolean).join(' · ')}</p>
        </div>
        <span className="sb-scroll" aria-hidden />
      </header>

      <Booklet faith={faith} e={e} />
      <SaveTheDate date={date} names={names} time={time} />

      <section className="sb-sec">
        <Reveal><h2 className="sb-h2">The <em>celebrations</em></h2></Reveal>
        {evs.map((ev, i) => <Celebration key={ev.name + i} ev={ev} colour={FAN_COLOURS[i % FAN_COLOURS.length]} index={i} />)}
      </section>

      <Moments photos={photos} />
      <WhatToWear />

      {e.location && (
        <section className="sb-sec">
          <Reveal><h2 className="sb-h2">Meet us in <em>{rest[rest.length - 1] || venueName}</em></h2></Reveal>
          <Reveal delay={120}>
            <div className="sb-arch"><img src="/silkbow/venue.webp" alt="" loading="lazy" /></div>
            <p className="sb-script lg">{venueName}</p>
            {rest.length > 0 && <p className="sb-body">{rest.join(', ')}</p>}
            {maps && <a className="sb-link" href={maps} target="_blank" rel="noreferrer">Get directions</a>}
          </Reveal>
        </section>
      )}

      {showRsvp && <Rsvp inviteId={inviteId} events={evs.map(x => x.name)} />}

      <footer className="sb-end" style={{ backgroundImage: 'url(/silkbow/silk.webp)' }}>
        <Bow untie={false} />
        <p className="sb-script lg">{names[0]} &amp; {names[1]}</p>
        <p className="sb-caps">With love, both our families</p>
      </footer>
    </div>
  );
}
