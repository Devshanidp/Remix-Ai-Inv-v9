import { useEffect, useRef } from 'react';

// A design's moving cover: a silent looping film from public/films (<name>.mp4, <name>-small.mp4, <name>.jpg).
export const filmVideo = (film: string, small = false) => `/films/${film}${small ? '-small' : ''}.mp4`;
export const filmStill = (film: string) => `/films/${film}.jpg`;

// Always moving while it is on screen. Only guests whose device asks for less motion see the still.
export const FilmLoop = ({ src, poster, className = '' }: { src: string; poster: string; className?: string }) => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.muted = true; // phones only start a film by themselves when it is muted
    let seen = false;
    const play = () => { if (seen && v.paused && !document.hidden) v.play().catch(() => {}); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) play(); else v.pause(); });
    io.observe(v);
    // Battery saver can refuse a film until the guest touches the page, and phones stop it when they leave the tab.
    window.addEventListener('pointerup', play);
    document.addEventListener('visibilitychange', play);
    return () => { io.disconnect(); window.removeEventListener('pointerup', play); document.removeEventListener('visibilitychange', play); v.pause(); };
  }, [src]);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1} aria-hidden="true" className={className} />;
};
