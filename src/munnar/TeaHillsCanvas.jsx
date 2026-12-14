import { useEffect, useRef } from 'react';

// Living background: sunrise over misty tea-plantation hills, drawn on a canvas.
// The ridges are painted once per size; each frame only moves them, the mist, the light rays and the gold dust.

const SUN = { x: 0.66, y: 0.3 };
// Far to near: where the ridge sits (share of the height), its swell, colours, parallax depth, tea rows.
const RIDGES = [
  { y: 0.33, amp: 0.05, freq: 1.5, seed: 1.2, top: '#8fb09a', low: '#cfd8b4', depth: 0.1 },
  { y: 0.38, amp: 0.05, freq: 1.2, seed: 4.1, top: '#5c8f74', low: '#a3bf95', depth: 0.22 },
  { y: 0.435, amp: 0.045, freq: 1.0, seed: 7.7, top: '#2f6f53', low: '#6b9c74', depth: 0.4, rows: 9, trees: 5 },
  { y: 0.5, amp: 0.045, freq: 0.85, seed: 2.6, top: '#175241', low: '#2f6f53', depth: 0.65, rows: 12, trees: 3 },
  { y: 0.59, amp: 0.045, freq: 0.7, seed: 9.3, top: '#0f3d32', low: '#0B2E26', depth: 1, rows: 15 },
];
const MIST = [
  { y: 0.36, h: 0.13, speed: 9, alpha: 0.6, after: 0 },
  { y: 0.415, h: 0.12, speed: -13, alpha: 0.5, after: 1 },
  { y: 0.48, h: 0.12, speed: 18, alpha: 0.4, after: 2 },
  { y: 0.56, h: 0.13, speed: -24, alpha: 0.3, after: 3 },
];
const MARGIN = 0.08; // ridges are painted wider than the screen so they can slide

const random = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const layer = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
};

const paintTree = (g, x, y, s, color) => {
  g.fillStyle = color;
  g.fillRect(x - s * 0.02, y - s, s * 0.04, s);
  for (let i = 0; i < 7; i++) {
    const k = i / 6, r = s * (0.07 + 0.1 * Math.sin(k * Math.PI));
    g.beginPath(); g.ellipse(x + Math.sin(i * 2.4) * s * 0.07, y - s * (0.38 + k * 0.64), r, r * 0.75, 0, 0, 7); g.fill();
  }
};

const paintRidge = (r, w, h, unit) => {
  const W = w * (1 + MARGIN * 2), c = layer(W, h), g = c.getContext('2d'), rand = random(Math.round(r.seed * 1000));
  const span = Math.max(W / unit, 0.75); // wide screens see more hills, not stretched ones
  const line = x => {
    const t = (x / W) * span * r.freq * 6.283;
    return h * (r.y + r.amp * (Math.sin(t + r.seed) * 0.62 + Math.sin(t * 2.1 + r.seed * 3) * 0.26 + Math.sin(t * 4.7 + r.seed) * 0.06));
  };
  for (let i = 0; i < (r.trees || 0) * Math.max(1, span); i++) {
    const x = rand() * W;
    paintTree(g, x, line(x) + 3, h * (0.035 + rand() * 0.035) * (0.7 + r.depth), r.top);
  }
  g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, line(x));
  g.lineTo(W, h); g.closePath();
  const fill = g.createLinearGradient(0, h * (r.y - r.amp), 0, h * Math.min(1, r.y + 0.22));
  fill.addColorStop(0, r.top); fill.addColorStop(1, r.low);
  g.fillStyle = fill; g.fill();
  if (r.rows) { // rows of clipped tea bushes following the slope
    g.save(); g.clip();
    let off = h * 0.006;
    for (let k = 0; k < r.rows; k++) {
      const size = h * (0.0045 + 0.0011 * k) * (0.6 + r.depth * 0.75);
      for (let x = -size + (k % 2) * size; x < W + size; x += size * 1.75) {
        const y = line(x) + off * (0.75 + 0.35 * Math.sin((x / W) * span * 5 + r.seed * 2 + k * 0.12)) + (rand() - 0.5) * size * 0.3;
        const rx = size * (1 + rand() * 0.25);
        g.fillStyle = 'rgba(6,30,24,.34)'; g.beginPath(); g.ellipse(x, y + size * 0.42, rx, size * 0.72, 0, 0, 7); g.fill();
        g.fillStyle = r.top; g.beginPath(); g.ellipse(x, y, rx, size * 0.62, 0, 0, 7); g.fill();
        g.fillStyle = `rgba(236,214,130,${0.12 + rand() * 0.2})`; g.beginPath(); g.ellipse(x + size * 0.15, y - size * 0.22, rx * 0.66, size * 0.26, 0, 0, 7); g.fill();
      }
      off += size * 2.5;
    }
    g.restore();
  }
  // Sunlight along the crest.
  g.beginPath();
  for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, line(x));
  g.strokeStyle = 'rgba(255,232,170,.4)'; g.lineWidth = Math.max(1, h * 0.0014); g.stroke();
  return c;
};

const paintMist = (w, h, seed) => {
  const c = layer(w, h), g = c.getContext('2d'), rand = random(seed);
  for (let i = 0; i < 22; i++) {
    const r = h * (0.2 + rand() * 0.28), x = rand() * w, y = h * (0.5 + (rand() - 0.5) * 0.3);
    // Drawn three times so the strip repeats without a seam.
    for (const dx of [-w, 0, w]) {
      g.save(); g.translate(x + dx, y); g.scale(3.2, 1);
      const m = g.createRadialGradient(0, 0, 0, 0, 0, r);
      m.addColorStop(0, 'rgba(252,248,236,.42)'); m.addColorStop(1, 'rgba(252,248,236,0)');
      g.fillStyle = m; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
    }
  }
  return c;
};

// One soft gold speck, stamped for every particle.
const paintSpark = () => {
  const c = layer(48, 48), g = c.getContext('2d'), m = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  m.addColorStop(0, 'rgba(255,244,205,1)'); m.addColorStop(0.14, 'rgba(255,226,140,.9)'); m.addColorStop(0.35, 'rgba(212,175,55,.3)'); m.addColorStop(1, 'rgba(212,175,55,0)');
  g.fillStyle = m; g.fillRect(0, 0, 48, 48);
  return c;
};

export default function TeaHillsCanvas({ isOpen = false, className = '' }) {
  const ref = useRef(null);
  const open = useRef(isOpen);
  useEffect(() => { open.current = isOpen; }, [isOpen]);

  useEffect(() => {
    const cv = ref.current, g = cv?.getContext('2d');
    if (!g) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, ridges = [], mists = [], sky, dust = [], raf = 0, visible = true, zoom = open.current ? 1 : 0;
    const spark = paintSpark();
    const aim = { x: 0, y: 0 }, at = { x: 0, y: 0 };

    const build = () => {
      const width = cv.clientWidth, height = cv.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio || 1, width > 900 ? 1.25 : 2);
      const nw = Math.round(width * scale), nh = Math.round(height * scale);
      if (nw === w && nh === h) return;
      w = cv.width = nw; h = cv.height = nh;
      sky = layer(w, h);
      const s = sky.getContext('2d'), up = s.createLinearGradient(0, 0, 0, h * 0.6);
      up.addColorStop(0, '#a9c4b8'); up.addColorStop(0.35, '#e9dcb4'); up.addColorStop(0.7, '#f8e3ae'); up.addColorStop(1, '#fbf0d2');
      s.fillStyle = up; s.fillRect(0, 0, w, h);
      ridges = RIDGES.map(r => paintRidge(r, w, h, h * 0.62));
      mists = MIST.map((m, i) => paintMist(Math.max(w * 1.4, h), h * m.h, 77 + i * 31));
      dust = Array.from({ length: width > 900 ? 70 : 38 }, () => ({
        x: Math.random(), y: 0.15 + Math.random() * 0.75, r: (0.6 + Math.random() * 1.9) * scale,
        v: 0.004 + Math.random() * 0.012, p: Math.random() * 6.28, d: 0.3 + Math.random(),
      }));
    };

    const draw = ms => {
      if (!w) return;
      const t = still ? 12 : ms / 1000;
      zoom += ((open.current ? 1 : 0) - zoom) * (still ? 1 : 0.022);
      at.x += (aim.x - at.x) * 0.04; at.y += (aim.y - at.y) * 0.04;
      const gone = still ? 0 : Math.min(1, Math.max(0, -cv.getBoundingClientRect().top / Math.max(1, cv.clientHeight)));
      const sway = still ? 0 : Math.sin(t * 0.12) * 0.35 + at.x;
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.drawImage(sky, 0, 0);

      // Rising sun and its rays.
      const sx = w * SUN.x - sway * w * 0.008, sy = h * (SUN.y + 0.05 - zoom * 0.05 + gone * 0.1), reach = Math.hypot(w, h);
      const glow = g.createRadialGradient(sx, sy, 0, sx, sy, h * 0.42);
      glow.addColorStop(0, 'rgba(255,250,224,1)'); glow.addColorStop(0.09, 'rgba(255,240,188,.95)');
      glow.addColorStop(0.3, 'rgba(250,212,122,.4)'); glow.addColorStop(1, 'rgba(250,212,122,0)');
      g.fillStyle = glow; g.fillRect(0, 0, w, h);

      const rays = k => {
        const light = g.createRadialGradient(sx, sy, 0, sx, sy, reach * 0.75);
        light.addColorStop(0, 'rgba(255,226,150,.55)'); light.addColorStop(0.5, 'rgba(255,214,120,.2)'); light.addColorStop(1, 'rgba(255,214,120,0)');
        g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = light;
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * 6.283 + t * 0.012, wide = 0.05 + 0.04 * Math.sin(i * 2.3 + t * 0.15);
          g.globalAlpha = k * (0.6 + 0.4 * Math.sin(t * 0.35 + i * 1.9));
          g.beginPath(); g.moveTo(sx, sy);
          g.lineTo(sx + Math.cos(a - wide) * reach, sy + Math.sin(a - wide) * reach);
          g.lineTo(sx + Math.cos(a + wide) * reach, sy + Math.sin(a + wide) * reach);
          g.fill();
        }
        g.restore();
      };

      RIDGES.forEach((r, i) => {
        const x = -w * MARGIN - sway * r.depth * w * 0.03;
        const y = (1 - zoom) * r.depth * h * 0.035 - gone * r.depth * h * 0.1 + at.y * r.depth * h * 0.008;
        const grow = 1 + zoom * r.depth * 0.05;
        g.drawImage(ridges[i], x - (ridges[i].width * (grow - 1)) / 2, y, ridges[i].width * grow, h * grow);
        MIST.forEach((m, j) => {
          if (m.after !== i) return;
          const c = mists[j], shift = (((t * m.speed * (h / 800)) % c.width) + c.width) % c.width;
          g.globalAlpha = m.alpha * (0.8 + 0.2 * Math.sin(t * 0.25 + j * 2));
          for (let px = shift - c.width; px < w; px += c.width) g.drawImage(c, px, h * m.y + y * 0.6);
          g.globalAlpha = 1;
        });
        if (i === 2) rays(1);
      });
      rays(0.7);

      // Gold dust in the light.
      g.globalCompositeOperation = 'lighter';
      for (const q of dust) {
        const y = (((q.y - t * q.v) % 1) + 1) % 1, x = (((q.x + Math.sin(t * 0.2 + q.p) * 0.03 - sway * q.d * 0.012) % 1) + 1) % 1;
        g.globalAlpha = (0.3 + 0.5 * Math.abs(Math.sin(t * 0.7 + q.p))) * Math.min(1, y * 5, (1 - y) * 4);
        g.drawImage(spark, x * w - q.r * 5, y * h - q.r * 5, q.r * 10, q.r * 10);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    };

    const tick = ms => { raf = 0; draw(ms); if (visible && !still) raf = requestAnimationFrame(tick); };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const size = new ResizeObserver(() => { build(); start(); });
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
    const move = e => { aim.x = (e.clientX / window.innerWidth) * 2 - 1; aim.y = (e.clientY / window.innerHeight) * 2 - 1; };
    build(); size.observe(cv); seen.observe(cv);
    if (window.matchMedia('(hover: hover)').matches) window.addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); window.removeEventListener('pointermove', move); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
