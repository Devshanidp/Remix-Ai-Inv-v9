import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Wand2, X } from 'lucide-react';
import type { InviteTemplate } from './templates';
import { peopleFor } from './people';
import { DesignStrip } from './DesignStrip';
import { coupleLabel, demoCouples, showUrl } from './demoCouples';

// Outer size of the phone, frame included. It is scaled down to fit the space, never cropped.
const PHONE = { w: 410, h: 820, border: 10 };

// Demo of one design: the real guest view inside a phone, the same design with other names,
// the other designs, and the button to start your own.
export const DemoPage = ({ template, eventType, onPick, onCreate, onClose }: {
  template: InviteTemplate; eventType: string;
  onPick: (t: InviteTemplate) => void; onCreate: () => void; onClose: () => void;
}) => {
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<'names' | 'designs'>('names');
  const [full, setFull] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [scale, setScale] = useState(0.6);
  const stage = useRef<HTMLDivElement>(null);

  const list = demoCouples(eventType, template.style);
  const chosen = list[index] || list[0];
  const src = showUrl(template.id, eventType, list[index] ? index : 0);
  const word = peopleFor(eventType).couple ? 'couples' : eventType === 'housewarming' ? 'families' : 'names';

  useEffect(() => setLoaded(false), [src]);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setScale(Math.max(0.25, Math.min(1, (el.clientHeight - 32) / PHONE.h, (el.clientWidth - 32) / PHONE.w)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (full) setFull(false); else onClose(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [full, onClose]);

  const tabClass = (on: boolean) => `pb-1 border-b-2 transition-colors ${on ? 'border-[#5e1526] text-[#5e1526] font-medium' : 'border-transparent text-[#6f5d64] hover:text-[#5e1526]'}`;

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white text-[#2b1a20]" style={{ fontFamily: 'Jost, sans-serif' }}>
      <header className="shrink-0 h-16 border-b border-black/5 flex items-center justify-between gap-3 pl-4 pr-2 md:px-6">
        <div className="min-w-0">
          <h1 className="truncate text-lg md:text-xl leading-tight text-[#5e1526]" style={{ fontFamily: '"Playfair Display", serif' }}>{coupleLabel(eventType, chosen)}</h1>
          <p className="truncate text-sm text-[#6f5d64]">{template.name} · Demo</p>
        </div>
        <div className="shrink-0 flex items-center gap-1">
          <button type="button" onClick={() => setFull(true)} className="h-11 px-3 md:px-4 rounded-full flex items-center gap-2 text-[#5e1526] hover:bg-[#f7eef1] transition-colors">
            <Maximize2 size={17} /> Full screen
          </button>
          <button type="button" onClick={onClose} aria-label="Close demo" className="w-11 h-11 rounded-full flex items-center justify-center text-[#5e1526] hover:bg-[#f7eef1] transition-colors"><X size={24} /></button>
        </div>
      </header>

      <div ref={stage} className="flex-1 min-h-0 relative overflow-hidden bg-[#f7eef1]">
        <div
          className={full ? 'fixed inset-0 z-[70] bg-white' : 'absolute left-1/2 top-1/2 bg-white overflow-hidden'}
          style={full ? undefined : {
            width: PHONE.w, height: PHONE.h, border: `${PHONE.border}px solid #22161b`, borderRadius: 54,
            transform: `translate(-50%, -50%) scale(${scale})`, boxShadow: '0 30px 70px rgba(60,20,35,.25)',
          }}
        >
          {!loaded && <p className="absolute inset-0 flex items-center justify-center text-xl text-[#6f5d64]">Opening invitation…</p>}
          {/* A new key per address keeps these out of the browser's Back history. */}
          <iframe key={src} src={src} title={`${template.name} demo`} allow="autoplay" onLoad={() => setLoaded(true)}
            className={`relative block w-full h-full border-0 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`} />
          {full && (
            <button type="button" autoFocus onClick={() => setFull(false)}
              className="absolute z-10 left-3 h-11 px-4 rounded-full bg-[#22161b]/85 text-white flex items-center gap-2 shadow-lg hover:bg-[#22161b] transition-colors"
              style={{ top: 'calc(12px + env(safe-area-inset-top))' }}>
              <Minimize2 size={17} /> Exit
            </button>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-black/5 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-5 px-4 pt-3 text-[15px]">
            <button type="button" aria-pressed={tab === 'names'} onClick={() => setTab('names')} className={tabClass(tab === 'names')}>Same design for {list.length} {word}</button>
            <button type="button" aria-pressed={tab === 'designs'} onClick={() => setTab('designs')} className={tabClass(tab === 'designs')}>More designs</button>
          </div>
          {tab === 'names' ? (
            <div className="no-scrollbar flex lg:flex-wrap gap-2 overflow-x-auto px-4 py-2.5">
              {list.map((x, i) => (
                <button key={x.p1 + x.p2} type="button" aria-pressed={x === chosen} onClick={() => setIndex(i)}
                  className={`shrink-0 h-11 px-5 rounded-full border transition-colors ${x === chosen ? 'bg-[#5e1526] border-[#5e1526] text-white' : 'border-black/10 hover:border-[#5e1526]/50'}`}>
                  {coupleLabel(eventType, x)}
                </button>
              ))}
            </div>
          ) : (
            <DesignStrip style={template.style} selectedId={template.id} names={[chosen.p1, chosen.p2].filter(Boolean)} onPick={onPick} />
          )}
        </div>
        <div className="flex flex-col items-center px-4" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
          <p className="text-sm text-[#6f5d64] mb-2 text-center">Preview only: replies and wishes are not saved</p>
          <button type="button" onClick={onCreate} className="w-full max-w-[520px] h-13 rounded-full bg-[#5e1526] text-white text-lg font-medium flex items-center justify-center gap-2.5 hover:bg-[#74203a] transition-colors">
            <Wand2 size={19} /> Create &amp; invite yours
          </button>
        </div>
      </div>
    </div>
  );
};
