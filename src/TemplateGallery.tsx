import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, BadgeCheck, Check, Heart, Mail, PencilLine, Plus, Search, ShieldCheck, Star, X } from 'lucide-react';
import { DESIGN_STYLES, stylesFor, EVENT_TYPES, SAMPLE_COUPLE, TEMPLATES, TIERS, TIER_FEATURES, tierIncludes, tierPrice, tierListPrice, PAYMENTS_ENABLED, type DesignStyle, type EventType, type InviteTemplate, type Tier } from './templates';
import { FloralArch, sceneColors } from './GrandEntrance';
import { peopleFor, type People } from './people';
import { FilmLoop, filmStill, filmVideo } from './FilmLoop';
import { ArtCover } from './art/ArtCover';


export const EventHome = ({ onSelect }: { onSelect: (event: EventType) => void }) => (
  <div className="min-h-screen bg-[#0d0b0e]">
    <header className="max-w-6xl mx-auto px-4 pt-6">
      <div className="bg-white rounded-full shadow-sm border border-white/10 px-6 py-3 flex items-center">
        <span className="text-2xl font-bold tracking-tight text-[#7a1424] font-['Playfair_Display',serif]">
          Invitation
        </span>
      </div>
    </header>

    <main className="max-w-6xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-5xl font-bold text-white font-['Playfair_Display',serif]">What are you celebrating?</h1>
        <p className="text-gray-400 mt-3 text-lg">Pick your occasion and we'll help you build a beautiful invitation website.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {EVENT_TYPES.map((ev, i) => (
          <motion.button
            key={ev.id}
            type="button"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            disabled={ev.comingSoon}
            onClick={() => onSelect(ev)}
            className={`group text-left bg-white rounded-[28px] overflow-hidden shadow-sm transition-all flex flex-col ${ev.comingSoon ? 'cursor-default' : 'hover:shadow-xl hover:-translate-y-1'}`}
          >
            <div className="relative h-28 md:h-40 shrink-0">
              <img src={ev.image} alt="" className={`w-full h-full object-cover ${ev.comingSoon ? 'grayscale-[40%]' : ''}`} />
              {ev.comingSoon && (
                <span className="absolute top-3 right-3 text-white text-xs md:text-sm font-bold px-3 py-1.5 rounded-full shadow" style={{ background: ev.color }}>
                  Coming Soon
                </span>
              )}
              <div
                className="absolute -bottom-7 left-4 md:left-6 w-14 h-14 md:w-20 md:h-20 rounded-2xl md:rounded-3xl border-4 border-white shadow-md flex items-center justify-center text-2xl md:text-4xl"
                style={{ background: ev.color }}
              >
                {ev.icon}
              </div>
            </div>
            <div className="px-4 md:px-6 pt-9 md:pt-11 pb-5 flex flex-col flex-1 items-center text-center">
              <h2 className="text-lg md:text-2xl font-bold text-gray-800 font-['Playfair_Display',serif]">{ev.label}</h2>
              <p className="text-gray-500 text-sm md:text-base mt-1 flex-1">{ev.tagline}</p>
              <span
                className="mt-4 inline-flex items-center gap-2 rounded-full pl-4 pr-1.5 py-1.5 font-bold text-sm md:text-base"
                style={{ background: `${ev.color}14`, color: ev.color }}
              >
                {ev.comingSoon ? 'Explore Soon' : 'Get Started'}
                <span className="w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center transition-transform group-hover:translate-x-0.5" style={{ background: `${ev.color}22` }}>
                  <ArrowRight size={16} />
                </span>
              </span>
            </div>
          </motion.button>
        ))}
      </div>

      <section className="max-w-md mx-auto mt-14 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#fbe3e8] flex items-center justify-center text-[#b83a5a]">
          <Heart size={28} fill="currentColor" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-white mt-5">{PAYMENTS_ENABLED ? "Free to design — pay only when you're ready" : 'Free to design, free to share'}</h2>
        <p className="text-gray-400 mt-2">Personalize your invitation website with zero commitment</p>
        <div className="mt-6 space-y-3 text-left">
          {[
            { icon: PencilLine, text: 'Edit and preview multiple times' },
            { icon: BadgeCheck, text: PAYMENTS_ENABLED ? "Pay only when you're ready to share" : 'Share with all your guests for free' },
            { icon: ShieldCheck, text: 'No ads · No hidden charges' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-4 bg-white/[0.06] border border-white/10 rounded-2xl px-4 py-3">
              <span className="w-11 h-11 rounded-xl bg-[#fbe3e8] text-[#b83a5a] flex items-center justify-center shrink-0"><Icon size={20} /></span>
              <span className="text-gray-200">{text}</span>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onSelect(EVENT_TYPES[0])}
          className="mt-8 w-full rounded-2xl py-4 text-white font-bold text-lg flex items-center justify-center gap-2 bg-gradient-to-r from-[#b83a5a] to-[#d65f7a] hover:brightness-110 transition"
        >
          Choose a Design <ArrowRight size={20} />
        </button>
      </section>
    </main>
  </div>
);

// Tall phone-shaped cover of a design, drawn with the template's own photo, colours and font.
const BISMILLAH_AR = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
const DesignCover = ({ t, p, occasion, photo }: { t: InviteTemplate; p: People; occasion: string; photo?: string }) => {
  const sample = (p.parents && t.style && SAMPLE_COUPLE[t.style]) || undefined;
  const names = p.couple ? [sample?.p2 || p.p2Ex || '', sample?.p1 || p.p1Ex] : [p.p1Ex];
  if (t.hero === 'art') {
    return (
      <div className="relative rounded-[26px] overflow-hidden shadow-[0_10px_30px_rgba(60,20,30,0.12)]">
        <ArtCover template={t} text={{ names, top: p.cardTop, occasion, wedding: p.parents, date: '12 December 2026' }} />
        {t.entrance === 'curtain' && <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-white/90 rounded-full px-2.5 py-1 whitespace-nowrap" style={{ color: t.accentDark }}>🎀 Curtain opening</span>}
      </div>
    );
  }
  const opening = { palace: '🚪 Palace doors open', velvet: '🎭 Velvet curtains open', silk: '🕊️ Silk veil opens' }[t.hero as string];
  if (opening) {
    return (
      <div className="relative aspect-[10/17] rounded-[26px] overflow-hidden shadow-[0_10px_30px_rgba(60,20,30,0.12)]">
        <img src={t.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-white/90 rounded-full px-2.5 py-1 whitespace-nowrap" style={{ color: t.accentDark }}>{opening}</span>
      </div>
    );
  }
  const nikah = t.style === 'nikah';
  const light = t.layout === 'cloud-nikah' || t.hero !== 'dark';
  const ink = t.layout === 'cloud-nikah' ? '#1f3358' : light ? t.accentDark : '#fff';
  const gold = t.layout === 'cloud-nikah' ? '#b08a43' : light ? t.accent : t.accentSoft;
  const overlay = t.layout === 'cloud-nikah'
    ? 'linear-gradient(180deg,rgba(246,249,253,.92) 0%,rgba(246,249,253,.35) 30%,rgba(246,249,253,.1) 48%,rgba(246,249,253,.85) 66%,#f6f9fd 100%)'
    : t.hero === 'dark'
      ? 'linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,.15) 40%,rgba(0,0,0,.25) 60%,rgba(0,0,0,.8) 100%)'
      : `linear-gradient(180deg,${t.accentSoft}f2 0%,${t.accentSoft}b3 30%,${t.accentSoft}33 50%,${t.accentSoft}e6 72%,${t.accentSoft} 100%)`;
  return (
    <div className="relative aspect-[10/17] rounded-[26px] overflow-hidden shadow-[0_10px_30px_rgba(60,20,30,0.12)]"
      style={t.hero === 'card' ? { background: `linear-gradient(180deg, ${sceneColors(t).from}, ${sceneColors(t).to})` } : { background: t.accentSoft }}>
      {t.film && !photo ? <FilmLoop src={filmVideo(t.film, true)} poster={filmStill(t.film)} className="absolute inset-0 w-full h-full object-cover" /> : <img src={photo || t.image} alt="" loading="lazy" className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${t.hero === 'card' ? 'opacity-25' : ''}`} />}
      {t.hero === 'card' ? <FloralArch template={t} /> : <div className="absolute inset-0" style={{ background: overlay }} />}
      {t.layout === 'cloud-nikah' && <div className="absolute inset-3 rounded-[18px] border pointer-events-none" style={{ borderColor: 'rgba(195,161,91,.7)' }} />}
      <div className="absolute inset-0 flex flex-col items-center text-center px-3 md:px-5 pt-12 md:pt-16 pb-4 md:pb-6" style={{ color: ink }}>
        <div className="min-h-[40px] md:min-h-[52px]">
          {nikah
            ? <p dir="rtl" lang="ar" className="text-[15px] md:text-[24px] leading-relaxed whitespace-nowrap" style={{ fontFamily: '"Amiri", serif', color: gold }}>{BISMILLAH_AR}</p>
            : <p className="text-[7.5px] md:text-[10px] tracking-[0.3em] uppercase mt-1" style={{ color: gold, fontFamily: '"Cinzel", serif' }}>{p.cardTop}</p>}
          {nikah && <p className="text-[7px] md:text-[9px] tracking-[0.3em] uppercase mt-1 opacity-80" style={{ fontFamily: '"Cinzel", serif' }}>In the name of Allah</p>}
        </div>
        <div className="flex-1 flex flex-col items-center justify-center w-full" style={{ fontFamily: t.font }}>
          <p className="text-[7.5px] md:text-[9px] tracking-[0.3em] uppercase mb-1.5 md:mb-2 opacity-80" style={{ fontFamily: '"Cinzel", serif' }}>The {occasion.toLowerCase()} of</p>
          <p className="text-[26px] md:text-[42px] leading-[1.05] break-words" style={{ textShadow: light ? 'none' : '0 2px 12px rgba(0,0,0,.4)' }}>{names[0]}</p>
          {names[1] && <><p className="italic text-xl md:text-2xl my-0.5" style={{ color: gold }}>&amp;</p>
            <p className="text-[26px] md:text-[42px] leading-[1.05] break-words" style={{ textShadow: light ? 'none' : '0 2px 12px rgba(0,0,0,.4)' }}>{names[1]}</p></>}
          <div className="flex items-center gap-2 my-3" style={{ color: gold }}><span className="h-px w-8 bg-current" /><span className="text-[8px]">◆</span><span className="h-px w-8 bg-current" /></div>
          <p className="text-[8px] md:text-[11px] tracking-[0.25em] md:tracking-[0.3em] uppercase" style={{ fontFamily: '"Cinzel", serif' }}>12 December 2026</p>
        </div>
        <p className="text-[10px] md:text-[11px] italic opacity-70 flex items-center gap-1.5" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
          <Mail size={12} /> Invitation
        </p>
      </div>
      {t.entrance === 'curtain' && <span className="absolute bottom-9 md:bottom-12 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-white/85 rounded-full px-2.5 py-1 whitespace-nowrap" style={{ color: t.accentDark }}>🎀 Curtain opening</span>}
    </div>
  );
};

const PAGE = 24;
const TIER_LABEL: Record<Tier, string> = { luxury: 'Signature', premium: 'Premium', standard: 'Standard', basic: 'Basic' };
const priceText = (tier: Tier) => `₹${tierListPrice(tier).toLocaleString('en-IN')}`;

export const TemplatePicker = ({
  eventLabel,
  eventType,
  selectedId,
  onSelect,
  onBack,
  backLabel = 'Back',
}: {
  eventLabel: string;
  eventType?: string;
  selectedId?: string;
  onSelect: (t: InviteTemplate) => void;
  onBack?: () => void;
  backLabel?: string;
}) => {
  const [tier, setTier] = useState<Tier | 'all'>('all');
  const [style, setStyle] = useState<DesignStyle | 'all'>('all');
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [showBenefits, setShowBenefits] = useState(false);
  const people = peopleFor(eventType);
  const wedding = !!people.parents && people.couple;
  const q = search.trim().toLowerCase();
  // Signature (luxury) first, top picks first within a tier.
  const styles = stylesFor(eventType);
  // Occasions with their own designs show those before the other styles.
  const own = wedding && styles[0] === 'nikah' ? null : styles[0];
  const rank = (t: InviteTemplate) => (own && t.style !== own ? 100 : 0) + (eventPhoto && t.hero !== 'art' ? 50 : 0) + TIERS.findIndex(x => x.id === t.tier) * 2 + (t.topPick ? 0 : 1);
  // Photo designs use wedding pictures, so other occasions get their own photo and see these last.
  const eventPhoto = people.parents ? undefined : EVENT_TYPES.find(e => e.id === eventType)?.image;
  const available = TEMPLATES.filter(t => styles.includes(t.style || 'classic'));
  const pool = [...available].sort((a, b) => rank(a) - rank(b))
    .filter(t => !q || `${t.name} ${t.tagline} ${t.style}`.toLowerCase().includes(q));
  const designs = pool.filter(t => (tier === 'all' || t.tier === tier) && (style === 'all' || t.style === style));
  // Draw a page of covers at a time; more appear as the visitor scrolls near the end.
  const [shown, setShown] = useState(PAGE);
  const more = useRef<HTMLDivElement>(null);
  useEffect(() => setShown(PAGE), [tier, style, q]);
  useEffect(() => {
    if (!more.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShown(n => n + PAGE), { rootMargin: '900px' });
    io.observe(more.current);
    return () => io.disconnect();
  }, [shown, designs.length]);
  const styleCount = (s: DesignStyle) => pool.filter(t => t.style === s && (tier === 'all' || t.tier === tier)).length;
  const tierInfo = tier === 'all' ? null : TIERS.find(t => t.id === tier)!;

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-5 md:px-6 py-2.5 md:py-3 text-[15px] md:text-lg border transition-colors ${active ? 'bg-[#5e1526] border-[#5e1526] text-white' : 'bg-white border-[#eadde1] text-[#2a1a1f] hover:border-[#5e1526]/40'}`;

  return (
    <div className="bg-[#fffdfc] min-h-full font-['Jost',ui-sans-serif,system-ui]">
      <div className="max-w-7xl mx-auto px-4 md:px-10 py-6 md:py-14">
        {onBack && (
          <button onClick={onBack} className="inline-flex items-center gap-2 text-[#7a5a62] hover:text-[#5e1526] font-medium mb-6">
            <ArrowLeft size={18} /> {backLabel}
          </button>
        )}
        <h1 className="text-[40px] leading-[1.05] md:text-7xl text-[#5e1526] font-['Playfair_Display',serif] font-medium tracking-tight">
          {available.length} designs for <em className="font-normal">your</em> {wedding ? 'celebration' : eventLabel.toLowerCase()}.
        </h1>
        <div className="flex items-center gap-3 mt-6 text-[#b08a43]"><span className="h-px w-12 bg-current" /><span className="text-xs">◆</span><span className="h-px w-12 bg-current" /></div>
        <p className="text-[#6d5a5f] text-lg md:text-2xl mt-5 max-w-3xl leading-relaxed font-light">
          Tap any design to see it exactly as your guests will. We personalise every one with your names, photos, colours and song.
        </p>

        {/* Style chips */}
        <div className="flex items-center gap-3 mt-10 md:mt-14">
          <div className="flex gap-3 overflow-x-auto no-scrollbar flex-1 pb-1">
            <button className={chip(style === 'all')} onClick={() => setStyle('all')}>All <span className="opacity-70 ml-1">{pool.filter(t => tier === 'all' || t.tier === tier).length}</span></button>
            {styles.map(id => DESIGN_STYLES.find(s => s.id === id)!).map(s => styleCount(s.id) > 0 && (
              <button key={s.id} className={chip(style === s.id)} onClick={() => setStyle(s.id)}>{s.label} <span className="opacity-60 ml-1">{styleCount(s.id)}</span></button>
            ))}
          </div>
          {searchOpen ? (
            <input autoFocus value={search} onChange={e => setSearch(e.target.value)} onBlur={() => !search && setSearchOpen(false)} placeholder="Search designs"
              className="w-40 md:w-56 rounded-full border border-[#eadde1] px-5 py-3 text-base outline-none focus:border-[#5e1526]" aria-label="Search designs" />
          ) : (
            <button onClick={() => setSearchOpen(true)} aria-label="Search designs" className="shrink-0 w-12 h-12 md:w-[70px] md:h-[70px] rounded-full border border-[#eadde1] bg-white flex items-center justify-center text-[#5e1526]">
              <Search size={22} />
            </button>
          )}
        </div>

        {/* Budget tabs */}
        <div className="mt-5 grid grid-cols-5 gap-1 p-1.5 md:p-2 rounded-2xl border border-[#f0e4e7] bg-gradient-to-b from-white to-[#fbf5f6]">
          {[{ id: 'all' as const, label: 'All', sub: 'Any budget' }, ...[...TIERS].reverse().map(t => ({ id: t.id, label: TIER_LABEL[t.id], sub: priceText(t.id) }))].map(t => {
            const active = tier === t.id;
            return (
              <button key={t.id} onClick={() => { setTier(t.id); setShowBenefits(false); }}
                className={`rounded-xl py-2.5 md:py-4 flex flex-col items-center transition-colors ${active ? 'bg-[#5e1526] text-white shadow' : 'text-[#2a1a1f] hover:bg-white'}`}>
                <span className="font-['Playfair_Display',serif] text-[13px] md:text-2xl leading-tight">{t.label}</span>
                <span className={`text-[10px] md:text-sm mt-0.5 ${active ? 'text-white/80' : 'text-[#7a6a6e]'}`}>{t.sub}</span>
              </button>
            );
          })}
        </div>

        {/* What the chosen tier includes */}
        {tierInfo && (
          <div className="mt-3">
            <button onClick={() => setShowBenefits(v => !v)} className="inline-flex items-center gap-2 text-sm md:text-base text-[#5e1526] font-medium">
              <Plus size={16} className={`transition-transform ${showBenefits ? 'rotate-45' : ''}`} /> What {TIER_LABEL[tierInfo.id]} includes
            </button>
            <AnimatePresence initial={false}>
              {showBenefits && (
                <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2.5 mt-3 bg-white border border-[#f0e4e7] rounded-2xl p-5">
                  {TIER_FEATURES.map(f => {
                    const ok = tierIncludes(tierInfo.id, f.from);
                    const label = f.label === 'Couple photos & parents' && !people.parents
                      ? `${people.couple ? `${people.p1} & ${people.p2}` : people.p1} photos` : f.label;
                    return (
                      <li key={f.label} className={`flex items-center gap-3 text-sm md:text-base ${ok ? 'text-[#3a2a2f]' : 'text-gray-400 line-through'}`}>
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${ok ? 'bg-[#f3e9dc] text-[#8a6a3a]' : 'bg-gray-100'}`}>{ok ? <Check size={13} /> : <X size={12} />}</span>
                        <span>{label}<span className="block text-xs text-gray-500" lang="ml">{f.ml}</span></span>
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Designs */}
        {designs.length === 0 ? (
          <p className="text-center text-[#7a6a6e] py-20 text-lg">No designs match. <button className="underline text-[#5e1526]" onClick={() => { setStyle('all'); setTier('all'); setSearch(''); }}>Show all</button></p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-8 gap-y-8 md:gap-y-12 mt-8 md:mt-10">
            {designs.slice(0, shown).map((t, i) => {
              const selected = t.id === selectedId;
              return (
                <motion.button key={t.id} type="button" onClick={() => onSelect(t)}
                  initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % PAGE < 8 ? i % PAGE : 8) * 0.04 }}
                  className="group self-start text-left focus:outline-none">
                  <div className={`relative rounded-[26px] transition-transform duration-300 group-hover:-translate-y-1.5 ${selected ? 'ring-2 ring-[#5e1526] ring-offset-4' : ''}`}>
                    <DesignCover t={t} p={people} occasion={eventLabel} photo={eventPhoto} />
                    <div className="absolute top-2.5 left-2.5 right-2.5 md:top-3 md:left-3 flex flex-wrap items-start gap-1.5">
                      {t.topPick && <span className="inline-flex items-center gap-1.5 bg-white/95 rounded-full px-2 md:px-3 py-1 md:py-1.5 text-[10px] md:text-sm font-medium text-[#2a1a1f] shadow-sm"><Star size={12} className="fill-[#b08a43] text-[#b08a43]" /> Top pick</span>}
                      {t.tier === 'luxury' && <span className="bg-[#5e1526] text-white rounded-full px-2 md:px-3 py-1 md:py-1.5 text-[10px] md:text-sm font-medium shadow-sm">Signature</span>}
                    </div>
                    {selected && <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#5e1526] text-white flex items-center justify-center shadow"><Check size={18} /></span>}
                  </div>
                  <p className="mt-4 text-lg md:text-2xl text-[#5e1526] font-['Playfair_Display',serif] leading-tight">{t.name}</p>
                  <p className="text-sm md:text-base text-[#6d5a5f] mt-1">
                    {DESIGN_STYLES.find(s => s.id === t.style)?.label || 'Classic'}{' · '}
                    <span className="font-medium text-[#2a1a1f]">{priceText(t.tier)}</span>
                  </p>
                </motion.button>
              );
            })}
          </div>
        )}
        {shown < designs.length && <div ref={more} className="h-24" aria-hidden />}
      </div>
    </div>
  );
};

// Shown when a paid design is picked. Drop the QR image at public/payment-qr.png.
export const PaymentModal = ({ template, price, tierLabel, inviteId, onClose }: { template: InviteTemplate; price: number; tierLabel: string; inviteId?: string | null; onClose: () => void }) => {
  const [qrMissing, setQrMissing] = useState(false);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }} onClick={e => e.stopPropagation()}
        className="relative bg-white rounded-3xl w-full max-w-sm p-6 text-center shadow-2xl">
        <button onClick={onClose} className="absolute top-3 right-3 p-2 rounded-full text-gray-400 hover:bg-gray-100" aria-label="Close"><X size={20} /></button>
        <p className="text-xs font-bold tracking-widest uppercase text-[#9b1c2e]">{tierLabel} design</p>
        <h3 className="text-2xl font-bold text-gray-800 mt-1 font-['Playfair_Display',serif]">{template.name}</h3>
        <p className="text-4xl font-bold text-gray-900 mt-3">₹{price}</p>
        <p className="text-gray-500 text-sm mt-1">Pay once to share your {tierLabel.toLowerCase()} invitation</p>
        <div className="mt-4 mx-auto w-52 h-52 rounded-2xl border border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50">
          {qrMissing ? (
            <span className="text-gray-400 text-sm px-4">Payment QR coming soon</span>
          ) : (
            <img src="/payment-qr.png" alt="Payment QR code" className="w-full h-full object-contain" onError={() => setQrMissing(true)} />
          )}
        </div>
        <p className="mt-2 font-bold text-gray-800">J@S Tech Solution</p>
        <p className="text-gray-400 text-xs">Scan with GPay, PhonePe, Paytm or any UPI app</p>
        <a
          href={`upi://pay?pa=shanid77shan@okhdfcbank&pn=${encodeURIComponent('J@S Tech Solution')}&am=${price}&cu=INR&tn=${encodeURIComponent(template.name + ' design')}`}
          className="mt-4 block w-full bg-[#9b1c2e] text-white font-bold py-3 rounded-full hover:bg-[#7a1424] md:hidden"
        >
          Pay ₹{price} with UPI app
        </a>
        <p className="text-gray-500 text-xs mt-2 select-all">UPI ID: shanid77shan@okhdfcbank</p>
        {inviteId && <p className="text-gray-700 text-xs mt-3">Invitation ID: <span className="font-mono font-bold select-all">{inviteId}</span></p>}
        <p className="text-gray-500 text-xs mt-2">After paying, send the payment screenshot on WhatsApp. Sharing unlocks here automatically once we confirm. You can keep this window open.</p>
        <a
          href={`https://wa.me/918848133032?text=${encodeURIComponent(`Hi! I paid ₹${price} to J@S Tech Solution for the ${template.name} (${tierLabel}) invitation${inviteId ? ` (ID: ${inviteId})` : ''}. Sharing the payment screenshot.`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-2 w-full bg-[#25D366] text-white font-bold py-3 rounded-full hover:bg-[#20bd5a]"
        >
          Send screenshot on WhatsApp
        </a>
        <button onClick={onClose} className="mt-3 w-full bg-gray-100 text-gray-700 font-bold py-3 rounded-full hover:bg-gray-200">Keep editing</button>
      </motion.div>
    </motion.div>
  );
};
