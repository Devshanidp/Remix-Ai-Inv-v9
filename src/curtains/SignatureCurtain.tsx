import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { artOf, isDark } from '../art/PageArt';
import { MotifArt } from '../art/motifs';
import { initial } from '../palace/RoyalPalace';
import type { InviteTemplate } from '../templates';
import { createCloth, MOVES, type Cloth } from './clothShader';
import { curtainPhoto, CURTAINS } from './curtains';

// The opening of a Signature design: its own fabric (public/curtains/<id>.webp) closed over the
// invitation, with a round seal in the design's colours. A tap opens it in the design's own way.
export const SignatureCurtain = ({ template, names, onOpenStart, onOpened }: {
  template: InviteTemplate; names: string[]; onOpenStart?: () => void; onOpened: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState<'loading' | 'cloth' | 'plain'>('loading');
  const canvas = useRef<HTMLCanvasElement>(null);
  const openRef = useRef(false);
  const done = useRef(onOpened);
  done.current = onOpened;
  const still = useReducedMotion();
  const { colors: c, motif } = artOf(template);
  const [move, flip = false] = CURTAINS[template.id];

  // The page underneath must not scroll while the curtain is closed. (Not done with body overflow:
  // some designs set that themselves for their own cover.)
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    const stop = (e: Event) => e.preventDefault();
    el.addEventListener('wheel', stop, { passive: false });
    el.addEventListener('touchmove', stop, { passive: false });
    return () => { el.removeEventListener('wheel', stop); el.removeEventListener('touchmove', stop); };
  }, []);

  useEffect(() => {
    let frame = 0, cloth: Cloth | null = null, gone = false, t = 0, last = 0, shown = false;
    const photo = new Image();
    const tick = (now: number) => {
      const step = Math.min(50, now - (last || now));
      last = now;
      if (openRef.current && !still) t = Math.min(1, t + step / MOVES[move].ms);
      cloth!.draw(t, still ? 0 : now / 1000);
      if (!shown) { shown = true; setReady('cloth'); }
      if (t >= 1 || (openRef.current && still)) { done.current(); return; }
      frame = requestAnimationFrame(tick);
    };
    // Without the photo or WebGL the plain coloured panel simply fades away.
    const plain = () => { if (!gone) setReady('plain'); };
    photo.onload = () => {
      if (gone) return;
      cloth = createCloth(canvas.current!, photo, move, flip);
      if (cloth) frame = requestAnimationFrame(tick); else plain();
    };
    photo.onerror = plain;
    photo.src = curtainPhoto(template.id);
    return () => { gone = true; cancelAnimationFrame(frame); cloth?.destroy(); };
  }, [template.id, move, flip, still]);

  useEffect(() => { if (open && ready === 'plain') done.current(); }, [open, ready]);

  const enter = () => {
    if (open) return;
    openRef.current = true;
    setOpen(true);
    onOpenStart?.();      // inside the tap, so browsers allow the music
  };

  const dark = isDark(c.bg);
  const ring = dark ? c.line : c.accent;
  return (
    <motion.div ref={root} className={`fixed inset-0 z-[90] overflow-hidden select-none ${open ? 'pointer-events-none' : 'cursor-pointer'}`}
      onClick={enter} exit={{ opacity: 0, transition: { duration: ready === 'cloth' && !still ? 0.15 : 0.5 } }}>
      {/* Plain colour until the fabric has loaded, then the shade the curtain casts on the page */}
      <motion.div className="absolute inset-0" initial={false}
        animate={{ opacity: ready !== 'cloth' ? 1 : open ? 0 : 0.5 }} transition={{ duration: ready === 'cloth' && open ? 1.6 : 0.4 }}
        style={{ background: ready === 'cloth' ? '#000' : `linear-gradient(${c.bg}, ${c.bg2})` }} />
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 w-full h-full transition-opacity duration-500" style={{ opacity: ready === 'cloth' ? 1 : 0 }} />

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <motion.button type="button" disabled={open} aria-label="Tap to open the invitation"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={open ? { scale: 1.25, opacity: 0, transition: { duration: 0.45 } } : { scale: 1, opacity: 1, transition: { duration: 0.7, delay: 0.25 } }}
          whileTap={open ? undefined : { scale: 0.95 }}
          className="relative pointer-events-auto cursor-pointer flex flex-col items-center rounded-[32px] focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-white">
          <span className="relative w-40 h-40 rounded-full p-[7px]" style={{ background: `linear-gradient(145deg, ${c.bg}, ${ring} 45%, ${c.bg2})`, boxShadow: '0 18px 44px rgba(0,0,0,.45)' }}>
            <span className="w-full h-full rounded-full flex items-center justify-center" style={{ background: `radial-gradient(circle at 38% 30%, ${c.bg}, ${c.bg2})`, boxShadow: `inset 0 0 0 4px ${c.bg}, inset 0 0 0 5px ${ring}` }}>
              {motif !== 'none' && <svg viewBox="-16 -16 32 32" className="w-[68%] h-[68%]" aria-hidden="true"><MotifArt motif={motif} c={c} initials={names.map(initial).filter(Boolean)} /></svg>}
            </span>
          </span>
          <span className="mt-5 px-7 py-3 rounded-full text-[17px] leading-none font-medium shadow-lg" style={{ background: c.bg, color: c.ink, boxShadow: `0 8px 24px rgba(0,0,0,.35), inset 0 0 0 1px ${ring}`, fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 600 }}>
            Tap to open
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
};
