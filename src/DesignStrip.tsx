import { useEffect, useRef } from 'react';
import { TEMPLATES, type DesignStyle, type InviteTemplate } from './templates';
import { ArtCover } from './art/ArtCover';

// Row of small covers under a design demo, to jump straight to another design of the same style.
// Its height (108px) is also used by the --strip variable in index.css.
export const DesignStrip = ({ style, selectedId, names, onPick }: {
  style?: DesignStyle; selectedId: string; names: string[]; onPick: (t: InviteTemplate) => void;
}) => {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (el && row.current) row.current.scrollTo({ left: el.offsetLeft - row.current.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [selectedId]);
  const designs = TEMPLATES.filter(t => t.style === style);
  if (designs.length < 2) return null;
  return (
    <div ref={row} className="relative shrink-0 h-[108px] bg-white border-t border-gray-100 flex gap-2.5 overflow-x-auto px-4 pt-2.5 pb-1" style={{ scrollbarWidth: 'thin' }} aria-label="More designs">
      {designs.map(t => (
        <button key={t.id} type="button" onClick={() => t.id !== selectedId && onPick(t)} title={t.name} aria-label={t.name} aria-current={t.id === selectedId}
          className={`shrink-0 w-[50px] h-[85px] rounded-lg overflow-hidden relative transition-transform hover:-translate-y-0.5 ${t.id === selectedId ? 'ring-2 ring-offset-2 ring-[#5e1526]' : 'ring-1 ring-black/10'}`}>
          {t.hero === 'art'
            ? <ArtCover template={t} text={{ names, top: '', occasion: '', wedding: false, date: '' }} />
            : <img src={t.image.replace('w=1200', 'w=160')} alt="" loading="lazy" className="w-full h-full object-cover" />}
        </button>
      ))}
    </div>
  );
};
