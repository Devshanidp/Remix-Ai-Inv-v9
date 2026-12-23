import React from 'react';
import type { InviteTemplate } from '../templates';
import { isScript, type Frame } from './artTemplates';
import { FrameArt, H, W } from './frames';
import { CoverMotion, FestivePetals, Kolam, LightSeam, MandalaHalo, StringLights, motifClass, openingClass } from './motion';
import { MotifArt } from './motifs';
import './art.css';

// Illustrated cover. The lettering is sized in cqw (1% of the cover's width), so the
// gallery thumbnail and the full-size invitation are the same picture at two sizes.
const BISMILLAH = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

// Space each frame needs: top, sides, bottom (cqw).
const PAD: Partial<Record<Frame, [number, number, number]>> = {
  rays: [21, 12, 12], garland: [37, 13, 13], mughal: [25, 17, 16], gothic: [27, 17, 12], temple: [30, 18, 12], bunting: [34, 10, 22],
  corners: [32, 12, 32], wreath: [24, 18, 24], clouds: [20, 12, 33], hills: [18, 12, 52], arch: [22, 17, 12], balloons: [20, 17, 18], band: [26, 10, 26], editorial: [26, 10, 22],
};

export interface CoverText {
  names: string[]; top: string; occasion: string;
  wedding: boolean; // show the Nikah / Hindu blessing line
  date: string; time?: string; venue?: string;
}

// Largest lettering (cqw) that keeps the longest word on one line.
const fitName = (names: string[], font: string, width: number) => {
  const longest = Math.max(1, ...names.flatMap(n => n.split(/\s+/)).map(w => w.length));
  const perChar = isScript(font) ? 0.5 : /Rozha|DM Serif|Fredoka|Cinzel|Poiret/.test(font) ? 0.68 : 0.58;
  const lines = names.reduce((n, x) => n + (x.length > 11 ? 2 : 1), 0);
  return Math.min(isScript(font) ? 19 : 16, width / (longest * perChar), lines > 2 ? 9.6 : 99);
};

export const ArtCover = ({ template: t, text, photo, live }: { template: InviteTemplate; text: CoverText; photo?: string; live?: boolean }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const { frame, motif, colors: c } = t.art!;
  const [top, side, bottom] = PAD[frame] || [19, 15, 17];
  const left = frame === 'editorial', rays = frame === 'rays';
  const names = text.names.filter(Boolean);
  // Long names take more lines, so the picture above them gives up some room.
  const tight = names.some(n => n.length > 11) && names.length > 1;
  const pic = rays ? 32 : tight ? 21 : 27;
  const size = fitName(names, t.font, 100 - side * 2);
  const playful = /Fredoka|Pacifico/.test(t.font);
  const caps: React.CSSProperties = { fontFamily: playful ? '"Fredoka", sans-serif' : '"Marcellus", "Cinzel", serif', letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: '3.3cqw', lineHeight: 1.6 };
  const nikah = text.wedding && t.style === 'nikah';
  const hindu = text.wedding && t.style === 'hindu';
  const festive = live && t.style === 'hindu';

  return (
    <div className={`relative w-full overflow-hidden ${live ? 'art-live' : ''}`} style={{ containerType: 'inline-size', aspectRatio: `${W} / ${H}`, background: `linear-gradient(180deg, ${c.bg}, ${c.bg2})`, color: c.ink }}>
      <svg viewBox={`0 0 ${W} ${H}`} className={`absolute inset-0 w-full h-full ${live ? openingClass(frame) : ''}`} aria-hidden><FrameArt frame={frame} c={c} id={id} /></svg>
      {live && <CoverMotion frame={frame} c={c} />}
      {festive && <><LightSeam /><StringLights c={c} /><FestivePetals /><Kolam c={c} /></>}
      <div className={`absolute inset-0 flex flex-col ${left ? 'items-start text-left' : 'items-center text-center'} ${live ? 'art-in' : ''}`}
        style={{ padding: `${top}cqw ${side}cqw ${bottom}cqw`, justifyContent: rays ? 'flex-start' : left ? 'space-between' : 'center' }}>
        {photo && !left ? (
          <img src={photo} alt="" className="object-cover shrink-0"
            style={{ width: rays ? '32cqw' : tight ? '25cqw' : '31cqw', height: rays ? '32cqw' : tight ? '26cqw' : frame === 'hills' ? '31cqw' : '35cqw', borderRadius: rays ? '50%' : '16cqw 16cqw 2cqw 2cqw', border: `0.8cqw solid ${c.line}` }} />
        ) : motif !== 'none' && (
          <div className="shrink-0 relative" style={{ width: `${pic}cqw`, height: `${pic}cqw` }} aria-hidden>
            {festive && <MandalaHalo c={c} />}
            <svg viewBox="-16 -16 32 32" className={`relative w-full h-full ${live ? motifClass(motif) : ''}`}>
              <MotifArt motif={motif} c={c} initials={names.map(n => n.replace(/^The\s+/i, '').charAt(0).toUpperCase())} />
            </svg>
          </div>
        )}

        <div style={{ marginTop: left ? 0 : rays ? '9cqw' : '3cqw' }}>
          {nikah && <p dir="rtl" lang="ar" style={{ fontFamily: '"Amiri", serif', fontSize: '5.6cqw', lineHeight: 1.7, color: c.line, whiteSpace: 'nowrap', marginBottom: '1.4cqw' }}>{BISMILLAH}</p>}
          {hindu && <p lang="sa" style={{ fontFamily: '"Tiro Devanagari Hindi", serif', fontSize: '4.6cqw', lineHeight: 1.6, color: c.line }}>॥ श्री गणेशाय नमः ॥</p>}
          <p style={caps}>{text.top}</p>
        </div>
        {left && photo && <img src={photo} alt="" className="object-cover shrink-0" style={{ width: '44cqw', height: '34cqw' }} />}

        <div className={festive ? 'art-shine' : undefined} style={{ ['--ink' as any]: c.ink, ['--l' as any]: c.line, fontFamily: t.font, fontSize: `${size}cqw`, lineHeight: isScript(t.font) ? 1.15 : 1.06, margin: '3cqw 0', maxWidth: '100%', overflowWrap: 'break-word' }}>
          {names.map((n, i) => (
            <React.Fragment key={i}>
              {i > 0 && <p className={live ? 'art-amp' : undefined} style={{ fontSize: '6.4cqw', lineHeight: 1.2, color: c.line, fontFamily: '"Playfair Display", serif', fontStyle: 'italic' }}>&amp;</p>}
              <p>{n}</p>
            </React.Fragment>
          ))}
        </div>

        <div style={{ width: '100%', maxWidth: frame === 'wreath' ? '50cqw' : frame === 'corners' || frame === 'sprigs' ? '58cqw' : undefined }}>
          <p style={caps}>{text.occasion}</p>
          <div className="flex items-center" style={{ justifyContent: left ? 'flex-start' : 'center', gap: '2cqw', margin: '1.8cqw 0', color: c.line }}>
            <span style={{ height: 1, width: '12cqw', background: 'currentColor' }} /><span style={{ width: '1.5cqw', height: '1.5cqw', background: 'currentColor', transform: 'rotate(45deg)' }} /><span style={{ height: 1, width: '12cqw', background: 'currentColor' }} />
          </div>
          <p style={{ fontFamily: isScript(t.font) ? '"Cormorant Garamond", serif' : t.font, fontSize: '5.2cqw', lineHeight: 1.3 }}>{text.date}{text.time && <span className="block" style={{ fontSize: '4.6cqw' }}>{text.time}</span>}</p>
          {text.venue && <p className="line-clamp-2" style={{ fontFamily: '"Jost", sans-serif', fontSize: '3.8cqw', lineHeight: 1.4, marginTop: '1cqw' }}>{text.venue}</p>}
        </div>
      </div>
    </div>
  );
};
