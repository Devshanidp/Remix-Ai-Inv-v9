import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { config as C } from './config';
import './nikah.css';

const BISMILLAH = '﷽';
const DUA = 'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ';
const noDr = (n: string) => n.replace(/^Dr\.?\s*/i, '').toUpperCase();
const pad = (n: number) => String(n).padStart(2, '0');

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${C.venueName} ${C.venuePlace}`)}`;
const calendarUrl = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
  action: 'TEMPLATE',
  text: C.calendar.title,
  dates: `${C.calendar.start}/${C.calendar.end}`,
  location: `${C.venueName}, ${C.venuePlace}`,
  details: C.nikahTime,
}).toString();

const Rule = () => <hr className="nk-rule" />;
const Label = ({ children, className = '' }: { children: React.ReactNode; className?: string }) =>
  <p className={`nk-cap ${className}`} style={{ color: 'var(--soft)' }}>{children}</p>;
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
const Countdown = () => {
  const target = new Date(C.eventDateISO).getTime();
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
const Rsvp = () => {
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
      if (C.SHEETS_URL) {
        await fetch(C.SHEETS_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ name: name.trim(), attending, guests: attending === 'yes' ? guests : 0 }) });
      }
      setState('done');
    } catch { setState('error'); }
  };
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
            {!C.SHEETS_URL && <p className="mt-4 text-xs" style={{ color: 'var(--soft)' }}>Preview only: add your Google Sheet link in config.</p>}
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
            <p className="italic text-center" style={{ color: 'var(--soft)', fontSize: 17 }}>{C.dayText} · {C.venueName}, {C.venuePlace}</p>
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
const Dua = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const fit = () => {
      const el = ref.current; if (!el) return;
      let s = 28; el.style.fontSize = s + 'px';
      while (el.scrollWidth > el.clientWidth && s > 12) { s -= .5; el.style.fontSize = s + 'px'; }
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return (
    <section className="nk-navy px-6 py-16 text-center">
      <p className="nk-cap" style={{ color: 'var(--gold)' }}>With love</p>
      <p className="italic mt-2" style={{ fontSize: 20, opacity: .85 }}>Blessings from family and friends</p>
      <h2 style={{ fontSize: 36, fontWeight: 300, marginTop: 14 }}>Barakallahu Lakuma</h2>
      <p className="nk-cap mt-2" style={{ color: 'var(--gold)' }}>{C.brideShort} &amp; {C.groomShort}</p>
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
const fmt = (d: Date | null) => d ? d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).replace(/,(?=[^,]*$)/, ',').toUpperCase() : 'JUST NOW';

const Wishes = () => {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [live, setLive] = useState(C.FIREBASE_WISHES);
  const [name, setName] = useState(''); const [text, setText] = useState(''); const [hp, setHp] = useState('');
  const [sending, setSending] = useState(false); const [err, setErr] = useState('');
  useEffect(() => {
    if (!C.FIREBASE_WISHES) return;
    const q = query(collection(db, C.wishesCollection), orderBy('createdAt', 'desc'), limit(60));
    return onSnapshot(q, snap => setWishes(snap.docs.map(d => {
      const v = d.data(); return { id: d.id, name: String(v.name || ''), text: String(v.text || ''), createdAt: v.createdAt instanceof Timestamp ? v.createdAt.toDate() : null };
    })), () => setLive(false));
  }, []);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim().slice(0, 60), t = text.trim().slice(0, 500);
    if (!n || !t || hp) return;
    setSending(true); setErr('');
    try {
      if (live) await addDoc(collection(db, C.wishesCollection), { name: n, text: t, createdAt: serverTimestamp() });
      else setWishes(w => [{ id: String(Date.now()), name: n, text: t, createdAt: new Date() }, ...w]);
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
        {!live && <p className="text-xs text-center" style={{ color: 'var(--soft)' }}>Demo mode: wishes stay on this device only.</p>}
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

/* ---------- Page ---------- */
export default function NikahTemplate() {
  const [gate, setGate] = useState<'shown' | 'fading' | 'gone'>('shown');
  const [musicOn, setMusicOn] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const wasPlaying = useRef(false);

  useEffect(() => {
    document.title = C.calendar.title;
    document.body.style.overflow = gate === 'gone' ? '' : 'hidden';
    return () => { document.body.style.overflow = ''; };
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
  const open = () => { play(); setGate('fading'); setTimeout(() => setGate('gone'), 950); };
  const toggle = () => { const a = audio.current; if (!a) return; if (a.paused) play(); else { a.pause(); setMusicOn(false); } };

  return (
    <div className="nk">
      <audio ref={audio} src={C.assets.song} loop preload="auto" />
      <Petals />

      {gate !== 'gone' && (
        <div className={`nk-gate ${gate === 'fading' ? 'out' : ''}`} style={{ backgroundImage: `url(${C.assets.gateBg})`, backgroundPosition: '50% 30%' }}>
          <div className="nk-gate-shade" />
          <div className="nk-gate-frame" />
          <div className="nk-gate-inner">
            <div>
              <p className="nk-ar" style={{ fontSize: 44, color: 'var(--gold)', lineHeight: 1.3 }}>{BISMILLAH}</p>
              <p className="nk-cap mt-3" style={{ color: 'var(--navy)', letterSpacing: '.34em' }}>Wedding Invitation</p>
            </div>
            <div>
              <p className="nk-big">{C.brideShort}</p>
              <p className="nk-with" style={{ fontSize: 26 }}>with</p>
              <p className="nk-big">{C.groomShort}</p>
              <Rule />
              <p style={{ fontStyle: 'italic', fontWeight: 600, fontSize: 19, color: 'var(--navy)' }}>{C.dayText}</p>
              <button type="button" onClick={open} className="nk-btn nk-btn-navy mt-6" style={{ minWidth: 216 }}>Open Invitation</button>
            </div>
          </div>
        </div>
      )}

      {gate === 'gone' && (
        <button type="button" className="nk-sound" onClick={toggle} aria-pressed={musicOn} aria-label={musicOn ? 'Mute music' : 'Play music'}>
          <SpeakerIcon on={musicOn} />
        </button>
      )}

      <main className="nk-page">
        {/* Hero */}
        <section className="nk-hero">
          <video autoPlay muted loop playsInline poster={C.assets.heroPoster} src={C.assets.heroVideo} />
          <div className="nk-hero-fade" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 text-center">
            <p className="nk-cap" style={{ color: 'var(--soft)', fontSize: 11 }}>The wedding of</p>
            <p className="nk-cap mt-5" style={{ color: 'var(--gold-d)', fontSize: 10 }}>Dr.</p>
            <p style={{ fontSize: 30, fontWeight: 400, letterSpacing: '.14em', color: 'var(--navy)' }}>{noDr(C.brideFull)}</p>
            <p className="nk-with" style={{ fontSize: 24 }}>with</p>
            <p className="nk-cap" style={{ color: 'var(--gold-d)', fontSize: 10 }}>Dr.</p>
            <p style={{ fontSize: 30, fontWeight: 400, letterSpacing: '.14em', color: 'var(--navy)' }}>{noDr(C.groomFull)}</p>
            <p className="nk-cap mt-4" style={{ color: 'var(--ink)', fontSize: 11 }}>{C.dayText}</p>
            <button type="button" aria-label="Scroll down" className="nk-nudge mt-6 mx-auto flex items-center justify-center"
              onClick={() => document.getElementById('nk-verse')?.scrollIntoView({ behavior: 'smooth' })}
              style={{ width: 44, height: 44, borderRadius: '50%', background: '#fff', border: 0, boxShadow: '0 6px 18px rgba(31,51,88,.18)', color: 'var(--navy)', fontSize: 18 }}>↓</button>
          </div>
        </section>

        {/* Verse */}
        <section id="nk-verse" className="nk-navy px-6 py-16 text-center">
          <p className="nk-ar" style={{ fontSize: 40, color: 'var(--gold)' }}>{BISMILLAH}</p>
          <p className="nk-cap mt-2" style={{ opacity: .8 }}>Wedding · 2026</p>
          <blockquote className="text-left mt-8 pl-4" style={{ borderLeft: '1px solid var(--gold)', fontStyle: 'italic', fontSize: 21, lineHeight: 1.5 }}>
            "And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquillity with them, and He has put love and mercy between your hearts."
            <footer className="nk-cap not-italic mt-3" style={{ fontSize: 10.5, color: 'var(--gold)', fontStyle: 'normal' }}>Qur'an · Ar-Rum 30:21</footer>
          </blockquote>
          <div className="nk-grid mt-10">
            {[['24', 'Date'], ['DEC', 'Month'], ['2026', 'Year'], ['11:30 AM', 'Nikah']].map(([v, l]) => (
              <div key={l}><div style={{ fontSize: v.length > 4 ? 19 : 26, fontWeight: 300 }}>{v}</div><div className="nk-cap mt-1" style={{ fontSize: 9.5, opacity: .75 }}>{l}</div></div>
            ))}
          </div>
          <p className="nk-cap mt-8" style={{ fontSize: 10.5, opacity: .8 }}>Thursday · By the grace of the Almighty</p>
        </section>

        {/* Marquee */}
        <div className="nk-marquee" aria-hidden="true">
          {[0, 1].map(k => (
            <div key={k} className="nk-marquee-track">
              {[...C.marqueeItems, ...C.marqueeItems].map((m, i) => (
                <span key={i} className="italic" style={{ fontSize: 20, padding: '0 18px' }}>{m}<span style={{ color: 'var(--gold)', marginLeft: 36 }}>✦</span></span>
              ))}
            </div>
          ))}
        </div>

        <Countdown />

        {/* Celebration */}
        <section className="px-7 pb-10 text-center">
          <Label>The celebration</Label>
          <Heading a="One day," b="one joy shared" />
          <Rule />
          <p style={{ fontSize: 20, lineHeight: 1.6 }}>
            We, {C.brideParents}, {C.brideHouse}, cordially invite you to join us for the wedding ceremony of our beloved daughter{' '}
            <strong style={{ color: 'var(--navy)' }}>{C.brideFull}</strong> with <strong style={{ color: 'var(--navy)' }}>{C.groomFull}</strong>, son of {C.groomParents}, {C.groomHouse}.
          </p>
        </section>

        {/* Event card */}
        <section className="px-6 pb-6">
          <div className="nk-card p-6 text-center">
            <p style={{ fontSize: 64, fontWeight: 300, color: 'var(--cloud)', lineHeight: 1 }}>01</p>
            <p className="italic" style={{ color: 'var(--soft)', fontSize: 18 }}>{C.dayText}</p>
            <h3 className="nk-cap mt-2" style={{ color: 'var(--navy)', fontSize: 15 }}>Wedding Ceremony</h3>
            <div className="mt-6 space-y-3 text-left">
              {[{ icon: <Clock />, l: 'Time', v: C.timeRange, s: C.nikahTime }, { icon: <Pin />, l: 'Venue', v: C.venueName, s: C.venuePlace }].map(t => (
                <div key={t.l} className="flex gap-4 items-start rounded-2xl p-4" style={{ background: 'var(--mist)' }}>
                  {t.icon}
                  <div><p className="nk-cap" style={{ fontSize: 10.5, color: 'var(--soft)' }}>{t.l}</p>
                    <p style={{ fontSize: 19, color: 'var(--navy)', fontWeight: 500 }}>{t.v}</p>
                    <p className="italic" style={{ color: 'var(--soft)', fontSize: 17 }}>{t.s}</p></div>
                </div>
              ))}
            </div>
            <div className="flex flex-col items-center gap-3 mt-6">
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="nk-btn nk-btn-navy" style={{ minWidth: 230 }}>Venue Location</a>
              <a href={calendarUrl} target="_blank" rel="noopener noreferrer" className="nk-btn nk-btn-out" style={{ minWidth: 230 }}>Add to Calendar</a>
            </div>
          </div>
        </section>

        <Rsvp />

        {/* Families */}
        <section className="px-6 py-14 text-center">
          <Label>Two families, one bond</Label>
          <p className="italic mt-2" style={{ fontSize: 22, color: 'var(--navy)' }}>With the blessings of our families</p>
          {[{ n: C.brideFull, rel: 'Daughter of', p: C.brideParents, h: C.brideHouse, g: C.brideGrandparents }, { n: C.groomFull, rel: 'Son of', p: C.groomParents, h: C.groomHouse, g: '' }].map((f, i) => (
            <div key={i} className="nk-card p-6 mt-6">
              <p className="nk-cap" style={{ color: 'var(--navy)', fontSize: 14 }}>{f.n}</p>
              <Rule />
              <p className="nk-cap" style={{ fontSize: 10, color: 'var(--gold-d)' }}>{f.rel}</p>
              <p style={{ fontSize: 20, marginTop: 6 }}>{f.p}</p>
              <p className="italic" style={{ color: 'var(--soft)', fontSize: 17 }}>{f.h}</p>
              {f.g && <p className="italic mt-2" style={{ color: 'var(--soft)', fontSize: 16 }}>{f.g}</p>}
            </div>
          ))}
          <p className="nk-cap mt-10" style={{ color: 'var(--gold-d)' }}>Sharing the happiness</p>
          <p style={{ fontSize: 22, color: 'var(--navy)', marginTop: 6 }}>{C.sharingHappiness}</p>
        </section>

        <Dua />
        <Wishes />

        {/* Footer */}
        <footer className="nk-navy px-6 py-14 text-center" style={{ paddingBottom: 'calc(56px + env(safe-area-inset-bottom))' }}>
          <p className="nk-cap" style={{ color: 'var(--gold)' }}>With love &amp; blessings</p>
          <p className="nk-cap mt-3" style={{ fontSize: 20, letterSpacing: '.24em' }}>{C.brideShort} &amp; {C.groomShort}</p>
          <Rule />
          <p className="nk-cap" style={{ fontSize: 10, opacity: .7 }}>Sharing the happiness</p>
          <p style={{ fontSize: 19, marginTop: 4 }}>{C.sharingHappiness}</p>
          <p className="italic mt-4" style={{ fontSize: 22, color: 'var(--gold)' }}>Insha Allah</p>
          <p className="nk-cap mt-4" style={{ fontSize: 10.5, opacity: .8 }}>{C.dayText.split('·').pop()!.trim()} • {C.venuePlace}</p>
          <p className="mt-8" style={{ fontSize: 13, opacity: .5 }}>{C.credit}</p>
        </footer>
      </main>
    </div>
  );
}
