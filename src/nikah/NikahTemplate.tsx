import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { fromConfig, type NikahData } from './nikahData';
import { FilmLoop } from '../FilmLoop';
import './nikah.css';

// "Cloud Nikah" template (id: cloud-nikah). All content comes from `data`; empty optional fields are hidden.

export type RsvpEntry = { name: string; attending: 'yes' | 'no'; guests: number };
export interface NikahProps {
  data?: NikahData;
  showRsvp?: boolean;
  showWishes?: boolean;
  showCountdown?: boolean;
  showMusic?: boolean;
  // Saves an RSVP; throw to show the error message. Missing = preview (nothing saved).
  onRsvp?: (r: RsvpEntry) => Promise<void>;
  // Firestore path of the wishes collection, e.g. ['invitations', id, 'wishes']. Missing = local demo.
  wishesPath?: string[];
  // Extra space above the floating sound button (e.g. under the app's preview header).
  soundTop?: number;
}

// Spelled out (not the U+FDFD ligature, whose Amiri glyph overflows its box on narrow screens).
const BISMILLAH = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
const DUA = 'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ';
// The sky behind the whole invitation; also stands in when the cover photo is missing.
const SKY = 'https://images.unsplash.com/photo-1499346030926-9a72daac6c63?auto=format&fit=crop&w=1200&q=80';
const pad = (n: number) => String(n).padStart(2, '0');
const TZ = { timeZone: 'Asia/Kolkata' } as const;

const Rule = () => <hr className="nk-rule" />;
const Label = ({ children }: { children: React.ReactNode }) =>
  <p className="nk-cap" style={{ color: 'var(--soft)' }}>{children}</p>;
const Heading = ({ a, b }: { a: string; b: string }) => (
  <h2 style={{ fontSize: 38, fontWeight: 300, color: 'var(--navy)', lineHeight: 1.15, marginTop: 10 }}>
    {a} <span className="nk-with">{b}</span>
  </h2>
);

/* ---------- Falling petals ---------- */
const Petals = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = ref.current!; const ctx = cv.getContext('2d')!;
    let w = 0, h = 0, raf = 0;
    const resize = () => { w = cv.width = window.innerWidth; h = cv.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const count = window.innerWidth < 500 ? 16 : 26;
    const mk = (top = false) => ({ x: Math.random() * w, y: top ? -10 : Math.random() * h, r: 3 + Math.random() * 5,
      a: .25 + Math.random() * .35, v: .3 + Math.random() * .7, p: Math.random() * Math.PI * 2 });
    const ps = Array.from({ length: count }, () => mk());
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const q of ps) {
        q.y += q.v; q.p += .015; q.x += Math.sin(q.p) * .5;
        if (q.y > h + 10) Object.assign(q, mk(true));
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.p);
        ctx.fillStyle = `rgba(168,190,226,${q.a})`;
        ctx.beginPath(); ctx.ellipse(0, 0, q.r, q.r * .55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="nk-petals" aria-hidden="true" />;
};

/* ---------- Countdown ---------- */
const Countdown = ({ iso }: { iso: string }) => {
  const target = new Date(iso).getTime();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (Date.now() >= target) return;
    const id = setInterval(() => { setNow(Date.now()); if (Date.now() >= target) clearInterval(id); }, 1000);
    return () => clearInterval(id);
  }, [target]);
  const diff = Math.max(0, target - now);
  const parts: [number, string][] = [[Math.floor(diff / 864e5), 'Days'], [Math.floor(diff / 36e5) % 24, 'Hours'],
    [Math.floor(diff / 6e4) % 60, 'Mins'], [Math.floor(diff / 1e3) % 60, 'Secs']];
  return (
    <section className="px-6 py-14 text-center">
      <Label>Together for</Label>
      <Rule />
      <div className="grid grid-cols-4 gap-2">
        {parts.map(([n, l]) => (
          <div key={l} className="nk-card py-4">
            <div style={{ fontSize: 40, fontWeight: 300, color: 'var(--navy)', lineHeight: 1 }}>{pad(n)}</div>
            <div className="nk-cap mt-2" style={{ fontSize: 10, color: 'var(--soft)' }}>{l}</div>
          </div>
        ))}
      </div>
      <Rule />
    </section>
  );
};

/* ---------- RSVP ---------- */
const Rsvp = ({ d, onRsvp }: { d: NikahData; onRsvp?: NikahProps['onRsvp'] }) => {
  const [name, setName] = useState('');
  const [attending, setAttending] = useState<'yes' | 'no'>('yes');
  const [guests, setGuests] = useState(1);
  const [hp, setHp] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (hp) { setState('done'); return; }
    setState('sending');
    try {
      await onRsvp?.({ name: name.trim().slice(0, 60), attending, guests: attending === 'yes' ? guests : 0 });
      setState('done');
    } catch { setState('error'); }
  };
  const summary = [d.dayText, [d.venueName, d.venuePlace].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  return (
    <section className="px-6 py-14 text-center">
      <Label>Will you join us</Label>
      <Heading a="Kindly send" b="your reply" />
      <p className="italic mt-2" style={{ color: 'var(--soft)', fontSize: 18 }}>Let the families know you are coming.</p>
      <div className="nk-card p-6 mt-8 text-left relative">
        {state === 'done' ? (
          <div className="text-center py-6">
            <p style={{ fontSize: 30, color: 'var(--navy)', fontWeight: 300 }}>Thank you, {name.trim()}</p>
            <Rule />
            <p className="italic" style={{ fontSize: 19, color: 'var(--soft)' }}>
              {attending === 'yes' ? 'We look forward to celebrating with you, Insha Allah.' : 'We will miss you and keep you in our prayers.'}
            </p>
            {!onRsvp && <p className="mt-4 text-xs" style={{ color: 'var(--soft)' }}>Preview only: replies are saved once the invitation is shared.</p>}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-7">
            <div className="nk-hp" aria-hidden="true">
              <label>Website<input tabIndex={-1} autoComplete="off" name="website" value={hp} onChange={e => setHp(e.target.value)} /></label>
            </div>
            <div>
              <label htmlFor="nk-name" className="flex items-center gap-3 nk-cap" style={{ color: 'var(--navy)' }}><span className="nk-step">1</span>Your name</label>
              <input id="nk-name" className="nk-input mt-2" required maxLength={60} value={name} onChange={e => setName(e.target.value)} placeholder="Full name" />
            </div>
            <div>
              <p className="flex items-center gap-3 nk-cap" style={{ color: 'var(--navy)' }}><span className="nk-step">2</span>Will you attend?</p>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {(['yes', 'no'] as const).map(v => (
                  <button key={v} type="button" aria-pressed={attending === v} onClick={() => setAttending(v)}
                    className={`nk-btn ${attending === v ? 'nk-btn-navy' : 'nk-btn-out'}`} style={{ padding: '0 8px', fontSize: 10, letterSpacing: '.14em', boxShadow: 'none' }}>
                    {v === 'yes' ? 'Joyfully accept' : 'Regretfully decline'}
                  </button>
                ))}
              </div>
            </div>
            {attending === 'yes' && (
              <div>
                <label htmlFor="nk-guests" className="flex items-center gap-3 nk-cap" style={{ color: 'var(--navy)' }}><span className="nk-step">3</span>How many will be joining?</label>
                <input id="nk-guests" type="number" min={1} max={20} className="nk-input mt-2" value={guests}
                  onChange={e => setGuests(Math.min(20, Math.max(1, Number(e.target.value) || 1)))} />
              </div>
            )}
            {summary && <p className="italic text-center" style={{ color: 'var(--soft)', fontSize: 17 }}>{summary}</p>}
            {state === 'error' && <p className="text-center text-sm" style={{ color: '#a33' }}>Could not send. Please check your connection and try again.</p>}
            <div className="text-center">
              <button type="submit" className="nk-btn nk-btn-navy" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Confirm RSVP'}</button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

/* ---------- Du'a with one-line auto-fit ---------- */
const Dua = ({ d }: { d: NikahData }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    let alive = true;
    const fit = () => {
      const el = ref.current; if (!el || !alive) return;
      let s = 28; el.style.fontSize = s + 'px';
      while (el.scrollWidth > el.clientWidth && s > 12) { s -= .5; el.style.fontSize = s + 'px'; }
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => { alive = false; window.removeEventListener('resize', fit); };
  }, []);
  return (
    <section className="nk-navy px-6 py-16 text-center">
      <p className="nk-cap" style={{ color: 'var(--gold)' }}>With love</p>
      <p className="italic mt-2" style={{ fontSize: 20, opacity: .85 }}>Blessings from family and friends</p>
      <h2 style={{ fontSize: 36, fontWeight: 300, marginTop: 14 }}>Barakallahu Lakuma</h2>
      <p className="nk-cap mt-2" style={{ color: 'var(--gold)' }}>{d.brideShort} &amp; {d.groomShort}</p>
      <Rule />
      <p ref={ref} dir="rtl" lang="ar" className="nk-ar" style={{ whiteSpace: 'nowrap', overflow: 'hidden', color: 'var(--gold)', lineHeight: 1.8 }}>{DUA}</p>
      <p className="italic mt-4" style={{ fontSize: 19, opacity: .9 }}>May Allah bless you both, shower His blessings upon you, and unite you together in goodness.</p>
      <p className="nk-cap mt-5" style={{ fontSize: 10.5, opacity: .7 }}>The prophetic du'a for the newly wed</p>
    </section>
  );
};

/* ---------- Wishes wall ---------- */
type Wish = { id: string; name: string; text: string; createdAt: Date | null };
const initials = (n: string) => { const w = n.trim().split(/\s+/); return ((w[0]?.[0] || '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
const fmt = (d: Date | null) => d ? d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).toUpperCase() : 'JUST NOW';

const Wishes = ({ path }: { path?: string[] }) => {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [live, setLive] = useState(!!path);
  const [name, setName] = useState(''); const [text, setText] = useState(''); const [hp, setHp] = useState('');
  const [sending, setSending] = useState(false); const [err, setErr] = useState('');
  const key = path?.join('/');
  useEffect(() => {
    if (!path) { setLive(false); return; }
    setLive(true);
    const q = query(collection(db, path[0], ...path.slice(1)), orderBy('createdAt', 'desc'), limit(60));
    return onSnapshot(q, snap => setWishes(snap.docs.map(d => {
      const v = d.data(); return { id: d.id, name: String(v.name || ''), text: String(v.text || ''), createdAt: v.createdAt instanceof Timestamp ? v.createdAt.toDate() : null };
    })), () => setLive(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim().slice(0, 60), t = text.trim().slice(0, 500);
    if (!n || !t || hp) return;
    setSending(true); setErr('');
    try {
      if (live && path) await addDoc(collection(db, path[0], ...path.slice(1)), { name: n, text: t, createdAt: serverTimestamp() });
      else setWishes(w => [{ id: String(Date.now()), name: n, text: t, createdAt: new Date() }, ...w].slice(0, 60));
      setText('');
    } catch { setErr('Could not send your wish. Please try again.'); }
    setSending(false);
  };
  const count = wishes.length;
  return (
    <section className="px-6 py-14 text-center">
      <Label>Your blessings</Label>
      <Heading a="Send your" b="heartfelt wishes" />
      <form onSubmit={send} className="nk-card p-6 mt-8 text-left space-y-5 relative">
        <div className="nk-hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} /></label></div>
        <div><label htmlFor="nk-wn" className="nk-cap" style={{ color: 'var(--navy)' }}>Your name</label>
          <input id="nk-wn" className="nk-input mt-1" maxLength={60} required value={name} onChange={e => setName(e.target.value)} /></div>
        <div><label htmlFor="nk-wt" className="nk-cap" style={{ color: 'var(--navy)' }}>Your message</label>
          <textarea id="nk-wt" className="nk-input mt-1" rows={3} maxLength={500} required value={text} onChange={e => setText(e.target.value)} style={{ resize: 'vertical' }} /></div>
        {err && <p className="text-sm" style={{ color: '#a33' }}>{err}</p>}
        <div className="text-center"><button className="nk-btn nk-btn-navy" disabled={sending}>{sending ? 'Sending' : 'Send your wish'}</button></div>
        {!live && <p className="text-xs text-center" style={{ color: 'var(--soft)' }}>Preview: wishes stay on this device until the invitation is shared.</p>}
      </form>
      <p className="nk-cap mt-10" style={{ color: 'var(--gold-d)' }}>
        {count === 0 ? 'Be the first to send a blessing' : `${count} ${count === 1 ? 'blessing' : 'blessings'} received`}
      </p>
      <div className="mt-5 space-y-3 text-left">
        {wishes.map(w => (
          <div key={w.id} className="nk-card p-4 flex gap-3">
            <div className="nk-cap shrink-0 flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--navy)', color: '#fff', letterSpacing: '.05em' }}>{initials(w.name)}</div>
            <div className="min-w-0">
              <p style={{ fontSize: 19, fontWeight: 600, color: 'var(--navy)' }}>{w.name}</p>
              <p className="nk-cap" style={{ fontSize: 10, color: 'var(--soft)', letterSpacing: '.12em' }}>{fmt(w.createdAt)}</p>
              <p dir="auto" className="mt-1" style={{ fontSize: 18, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{w.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ---------- Icons ---------- */
const SpeakerIcon = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 5 6 9H2v6h4l5 4z" />
    {on ? <><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></> : <><path d="m22 9-6 6" /><path d="m16 9 6 6" /></>}
  </svg>
);
const Clock = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
const Pin = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.6" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;

const Name = ({ title, name }: { title: string; name: string }) => (<>
  {title && <p className="nk-cap" style={{ color: 'var(--gold-d)', fontSize: 10 }}>{title}</p>}
  <p style={{ fontSize: 30, fontWeight: 400, letterSpacing: '.14em', color: 'var(--navy)', textTransform: 'uppercase' }}>{name}</p>
</>);

/* ---------- Page ---------- */
export default function NikahTemplate({ data, showRsvp = true, showWishes = true, showCountdown = true, showMusic = true, onRsvp, wishesPath, soundTop = 0 }: NikahProps) {
  const d = data || fromConfig();
  const [gate, setGate] = useState<'shown' | 'fading' | 'gone'>('shown');
  const [musicOn, setMusicOn] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const wasPlaying = useRef(false);
  const song = showMusic ? d.song : '';
  const date = d.eventDateISO ? new Date(d.eventDateISO) : null;

  // Lock scrolling (the page, or the app's preview panel the template sits in) while the cover shows.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const lock = gate === 'gone' ? '' : 'hidden';
    const panel = root.current?.parentElement?.closest<HTMLElement>('.overflow-y-auto');
    document.body.style.overflow = lock;
    if (panel) panel.style.overflow = lock;
    return () => { document.body.style.overflow = ''; if (panel) panel.style.overflow = ''; };
  }, [gate]);

  useEffect(() => {
    const onVis = () => {
      const a = audio.current; if (!a) return;
      if (document.hidden) { wasPlaying.current = !a.paused; a.pause(); }
      else if (wasPlaying.current) a.play().catch(() => setMusicOn(false));
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const play = () => {
    const a = audio.current; if (!a) return;
    a.volume = .7;
    a.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false));
  };
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const open = () => { play(); setGate('fading'); timer.current = setTimeout(() => setGate('gone'), 950); };
  const toggle = () => { const a = audio.current; if (!a) return; if (a.paused) play(); else { a.pause(); setMusicOn(false); } };

  const grid = date ? [
    [date.toLocaleDateString('en-GB', { ...TZ, day: '2-digit' }), 'Date'],
    [date.toLocaleDateString('en-GB', { ...TZ, month: 'short' }).toUpperCase(), 'Month'],
    [date.toLocaleDateString('en-GB', { ...TZ, year: 'numeric' }), 'Year'],
    [date.toLocaleTimeString('en-US', { ...TZ, hour: 'numeric', minute: '2-digit' }), 'Nikah'],
  ] : [];
  const weekday = date ? date.toLocaleDateString('en-GB', { ...TZ, weekday: 'long' }) : '';
  const shortDate = d.dayText.split('·').pop()!.trim();
  const families = [
    { n: d.brideFull, t: d.brideTitle, rel: 'Daughter of', p: d.brideParents, h: d.brideHouse, g: d.brideGrandparents },
    { n: d.groomFull, t: d.groomTitle, rel: 'Son of', p: d.groomParents, h: d.groomHouse, g: '' },
  ].filter(f => f.p || f.h || f.g);

  return (
    <div className="nk" ref={root}>
      {song && <audio ref={audio} src={song} loop preload="auto" />}
      <div className="nk-sky" aria-hidden="true"><i style={{ backgroundImage: `url(${SKY})` }} /><b /><b /><b /></div>
      <Petals />

      {gate !== 'gone' && (
        <div className={`nk-gate ${gate === 'fading' ? 'out' : ''}`} style={d.heroVideo ? { background: 'none' } : d.coverImage ? { backgroundImage: `url(${d.coverImage}), url(${SKY})`, backgroundPosition: '50% 30%' } : undefined}>
          <div className="nk-gate-shade" />
          <div className="nk-gate-frame" />
          <div className="nk-gate-inner">
            <div>
              <p dir="rtl" lang="ar" className="nk-ar" style={{ fontSize: 30, color: 'var(--gold)', lineHeight: 1.6, whiteSpace: 'nowrap' }}>{BISMILLAH}</p>
              <p className="nk-cap mt-3" style={{ color: 'var(--navy)', letterSpacing: '.34em' }}>Wedding Invitation</p>
            </div>
            <div>
              <p className="nk-big">{d.brideShort}</p>
              <p className="nk-with" style={{ fontSize: 26 }}>with</p>
              <p className="nk-big">{d.groomShort}</p>
              <Rule />
              {d.dayText && <p style={{ fontStyle: 'italic', fontWeight: 600, fontSize: 19, color: 'var(--navy)' }}>{d.dayText}</p>}
              <button type="button" data-open-invite onClick={open} className="nk-btn nk-btn-navy mt-6" style={{ minWidth: 216 }}>Open Invitation</button>
            </div>
          </div>
        </div>
      )}

      {gate === 'gone' && song && (
        <button type="button" className="nk-sound" style={{ top: `calc(${14 + soundTop}px + env(safe-area-inset-top))` }} onClick={toggle} aria-pressed={musicOn} aria-label={musicOn ? 'Mute music' : 'Play music'}>
          <SpeakerIcon on={musicOn} />
        </button>
      )}

      <main className="nk-page">
        {/* Hero */}
        <section className="nk-hero" /* the default cover is the sky itself */>
          {!d.heroVideo && d.heroPoster && !d.heroPoster.includes('photo-1499346030926') && <div className="nk-hero-photo" style={{ backgroundImage: `url(${d.heroPoster})` }} />}
          {/* The cover is see-through over a film, so the film is already moving before the invitation is opened. */}
          {d.heroVideo && <FilmLoop src={d.heroVideo} poster={d.heroPoster} />}
          <div className={`nk-hero-fade ${d.heroVideo ? 'mist' : ''}`} />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 text-center" style={d.heroVideo ? { opacity: gate === 'shown' ? 0 : 1, transition: 'opacity 1.2s ease .5s' } : undefined}>
            <p className="nk-cap mb-5" style={{ color: 'var(--soft)', fontSize: 11 }}>The wedding of</p>
            <Name title={d.brideTitle} name={d.brideFull} />
            <p className="nk-with" style={{ fontSize: 24 }}>with</p>
            <Name title={d.groomTitle} name={d.groomFull} />
            {d.dayText && <p className="nk-cap mt-4" style={{ color: 'var(--ink)', fontSize: 11 }}>{d.dayText}</p>}
            <button type="button" aria-label="Scroll down" className="nk-nudge mt-6 mx-auto flex items-center justify-center"
              onClick={() => document.getElementById('nk-verse')?.scrollIntoView({ behavior: 'smooth' })}
              style={{ width: 44, height: 44, borderRadius: '50%', background: '#fff', border: 0, boxShadow: '0 6px 18px rgba(31,51,88,.18)', color: 'var(--navy)', fontSize: 18 }}>↓</button>
          </div>
        </section>

        {/* Verse */}
        <section id="nk-verse" className="nk-navy px-6 py-16 text-center">
          <p dir="rtl" lang="ar" className="nk-ar" style={{ fontSize: 28, color: 'var(--gold)', lineHeight: 1.6 }}>{BISMILLAH}</p>
          {grid.length > 0 && <p className="nk-cap mt-2" style={{ opacity: .8 }}>Wedding · {grid[2][0]}</p>}
          <blockquote className="text-left mt-8 pl-4" style={{ borderLeft: '1px solid var(--gold)', fontStyle: 'italic', fontSize: 21, lineHeight: 1.5 }}>
            "And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquillity with them, and He has put love and mercy between your hearts."
            <footer className="nk-cap mt-3" style={{ fontSize: 10.5, color: 'var(--gold)', fontStyle: 'normal' }}>Qur'an · Ar-Rum 30:21</footer>
          </blockquote>
          {grid.length > 0 && <>
            <div className="nk-grid mt-10">
              {grid.map(([v, l]) => (
                <div key={l}><div style={{ fontSize: v.length > 4 ? 19 : 26, fontWeight: 300 }}>{v}</div><div className="nk-cap mt-1" style={{ fontSize: 9.5, opacity: .75 }}>{l}</div></div>
              ))}
            </div>
            <p className="nk-cap mt-8" style={{ fontSize: 10.5, opacity: .8 }}>{weekday} · By the grace of the Almighty</p>
          </>}
        </section>

        {/* Marquee */}
        {d.marqueeItems.length > 0 && (
          <div className="nk-marquee" aria-hidden="true">
            {[0, 1].map(k => (
              <div key={k} className="nk-marquee-track">
                {[...d.marqueeItems, ...d.marqueeItems].map((m, i) => (
                  <span key={i} className="italic" style={{ fontSize: 20, padding: '0 18px' }}>{m}<span style={{ color: 'var(--gold)', marginLeft: 36 }}>✦</span></span>
                ))}
              </div>
            ))}
          </div>
        )}

        {showCountdown && d.eventDateISO && <Countdown iso={d.eventDateISO} />}

        {/* Celebration */}
        <section className="px-7 py-10 text-center">
          <Label>The celebration</Label>
          <Heading a="One day," b="one joy shared" />
          <Rule />
          <p style={{ fontSize: 20, lineHeight: 1.6 }}>
            {d.brideParents ? <>We, {d.brideParents}{d.brideHouse && `, ${d.brideHouse}`}, cordially invite you to join us for the wedding ceremony of our beloved daughter </>
              : <>You are cordially invited to the wedding ceremony of </>}
            <strong style={{ color: 'var(--navy)' }}>{d.brideFull}</strong> with <strong style={{ color: 'var(--navy)' }}>{d.groomFull}</strong>
            {d.groomParents ? <>, son of {d.groomParents}{d.groomHouse && `, ${d.groomHouse}`}.</> : '.'}
          </p>
        </section>

        {/* Event card */}
        <section className="px-6 pb-6">
          <div className="nk-card p-6 text-center">
            <p style={{ fontSize: 64, fontWeight: 300, color: 'var(--cloud)', lineHeight: 1 }}>01</p>
            {d.dayText && <p className="italic" style={{ color: 'var(--soft)', fontSize: 18 }}>{d.dayText}</p>}
            <h3 className="nk-cap mt-2" style={{ color: 'var(--navy)', fontSize: 15 }}>Wedding Ceremony</h3>
            <div className="mt-6 space-y-3 text-left">
              {[{ icon: <Clock />, l: 'Time', v: d.timeRange, s: d.mainTime }, { icon: <Pin />, l: 'Venue', v: d.venueName, s: d.venuePlace }].filter(t => t.v).map(t => (
                <div key={t.l} className="flex gap-4 items-start rounded-2xl p-4" style={{ background: 'var(--mist)' }}>
                  {t.icon}
                  <div><p className="nk-cap" style={{ fontSize: 10.5, color: 'var(--soft)' }}>{t.l}</p>
                    <p style={{ fontSize: 19, color: 'var(--navy)', fontWeight: 500 }}>{t.v}</p>
                    {t.s && <p className="italic" style={{ color: 'var(--soft)', fontSize: 17 }}>{t.s}</p>}</div>
                </div>
              ))}
            </div>
            <div className="flex flex-col items-center gap-3 mt-6">
              {d.mapsUrl && <a href={d.mapsUrl} target="_blank" rel="noopener noreferrer" className="nk-btn nk-btn-navy" style={{ minWidth: 230 }}>Venue Location</a>}
              {d.calendarUrl && <a href={d.calendarUrl} target="_blank" rel="noopener noreferrer" className="nk-btn nk-btn-out" style={{ minWidth: 230 }}>Add to Calendar</a>}
            </div>
          </div>
        </section>

        {showRsvp && <Rsvp d={d} onRsvp={onRsvp} />}

        {/* Families */}
        {(families.length > 0 || d.sharingHappiness) && (
          <section className="px-6 py-14 text-center">
            <Label>Two families, one bond</Label>
            <p className="italic mt-2" style={{ fontSize: 22, color: 'var(--navy)' }}>With the blessings of our families</p>
            {families.map((f, i) => (
              <div key={i} className="nk-card p-6 mt-6">
                <p className="nk-cap" style={{ color: 'var(--navy)', fontSize: 14 }}>{f.t && `${f.t} `}{f.n}</p>
                <Rule />
                {f.p && <><p className="nk-cap" style={{ fontSize: 10, color: 'var(--gold-d)' }}>{f.rel}</p>
                  <p style={{ fontSize: 20, marginTop: 6 }}>{f.p}</p></>}
                {f.h && <p className="italic" style={{ color: 'var(--soft)', fontSize: 17 }}>{f.h}</p>}
                {f.g && <p className="italic mt-2" style={{ color: 'var(--soft)', fontSize: 16 }}>{f.g}</p>}
              </div>
            ))}
            {d.sharingHappiness && <>
              <p className="nk-cap mt-10" style={{ color: 'var(--gold-d)' }}>Sharing the happiness</p>
              <p style={{ fontSize: 22, color: 'var(--navy)', marginTop: 6 }}>{d.sharingHappiness}</p>
            </>}
          </section>
        )}

        <Dua d={d} />
        {showWishes && <Wishes path={wishesPath} />}

        {/* Footer */}
        <footer className="nk-navy px-6 py-14 text-center" style={{ paddingBottom: 'calc(56px + env(safe-area-inset-bottom))' }}>
          <p className="nk-cap" style={{ color: 'var(--gold)' }}>With love &amp; blessings</p>
          <p className="nk-cap mt-3" style={{ fontSize: 20, letterSpacing: '.24em' }}>{d.brideShort} &amp; {d.groomShort}</p>
          <Rule />
          {d.sharingHappiness && <>
            <p className="nk-cap" style={{ fontSize: 10, opacity: .7 }}>Sharing the happiness</p>
            <p style={{ fontSize: 19, marginTop: 4 }}>{d.sharingHappiness}</p>
          </>}
          <p className="italic mt-4" style={{ fontSize: 22, color: 'var(--gold)' }}>Insha Allah</p>
          {(shortDate || d.venuePlace || d.venueName) && <p className="nk-cap mt-4" style={{ fontSize: 10.5, opacity: .8 }}>{[shortDate, d.venuePlace || d.venueName].filter(Boolean).join(' • ')}</p>}
          <p className="mt-8" style={{ fontSize: 13, opacity: .5 }}>{d.credit}</p>
        </footer>
      </main>
    </div>
  );
}
