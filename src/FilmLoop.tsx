import { useEffect, useRef } from 'react';

// A design's moving cover: a silent looping film from public/films (<name>.mp4, <name>-small.mp4, <name>.jpg).
export const filmVideo = (film: string, small = false) => `/films/${film}${small ? '-small' : ''}.mp4`;
export const filmStill = (film: string) => `/films/${film}.jpg`;

// Plays only while it is on screen and `active`. Guests who ask for less motion, or are saving data, see the still.
export const FilmLoop = ({ src, poster, active = true, className = '' }: { src: string; poster: string; active?: boolean; className?: string }) => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || !active || saving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.muted = true; // phones only start a film by themselves when it is muted
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {}); // refused (low power mode): the still stays
      else v.pause();
    });
    io.observe(v);
    return () => { io.disconnect(); v.pause(); };
  }, [active, src]);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1} aria-hidden="true" className={className} />;
};
