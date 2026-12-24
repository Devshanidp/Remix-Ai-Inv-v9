// GET /api/og?id=<inviteId> -> square "Save the Date" preview image with the couple's photos.
// Square so WhatsApp's small square thumbnail shows the whole card instead of a cropped middle.
import { ImageResponse } from '@vercel/og';
import { PNG } from 'pngjs';
import jpeg from 'jpeg-js';
import { getInvite, isValidId, formatWhen, DEFAULT_GROOM, DEFAULT_BRIDE, type Invite } from './_invite.js';
import { peopleFor } from '../src/people.js';

// Node, not edge: edge responses are streamed without a Content-Length, and WhatsApp may skip such images.
export const config = { runtime: 'nodejs' };

const ROSE = '#c97b7b';
const INK = '#2b2b2b';
// Laid out on a 600px grid, rendered at 400px: with real photos a 540px PNG came to
// 250-290KB, right at WhatsApp's ~300KB limit, and WhatsApp then shows no image.
const SIZE = 400;
const k = SIZE / 600;
const px = (n: number) => Math.round(n * k);
const PHOTO_W = px(236);
const PHOTO_H = px(300);

// Plain-object elements so this file needs no JSX setup.
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}) =>
  ({ type, props: { style, children, ...extra } });

// Photos are stored as data URLs; defaults are remote. Remote ones are fetched
// up front so a dead link falls back to a plain box instead of failing the image.
async function loadPhoto(src: string, fallback: string): Promise<string | null> {
  const url = src || fallback;
  if (!url) return null;
  if (url.startsWith('data:image/')) return url;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.startsWith('image/')) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    let bin = '';
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return `data:${type};base64,${btoa(bin)}`;
  } catch {
    return null;
  }
}

const truncate = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

// One person: framed photo with their name and role underneath.
const person = (src: string | null, name: string, role: string) =>
  h('div', { display: 'flex', flexDirection: 'column', alignItems: 'center', width: PHOTO_W + px(12) }, [
    h('div', {
      width: PHOTO_W, height: PHOTO_H, display: 'flex', alignItems: 'center', justifyContent: 'center',
      borderRadius: px(14), overflow: 'hidden', border: `${px(6)}px solid white`, background: '#f6dede',
      boxShadow: '0 8px 22px rgba(0,0,0,0.18)',
    }, src
      ? h('img', { width: PHOTO_W, height: PHOTO_H, objectFit: 'cover' }, undefined, { src, width: PHOTO_W, height: PHOTO_H })
      : h('div', { fontSize: px(110), color: ROSE }, name[0].toUpperCase())),
    h('div', { fontSize: px(30), fontWeight: 700, color: INK, marginTop: px(12) }, truncate(name, 16)),
    h('div', { fontSize: px(16), letterSpacing: px(3), color: ROSE, textTransform: 'uppercase', marginTop: px(2) }, role),
  ]);

function card(i: Invite, groom: string | null, bride: string | null) {
  const p = peopleFor(i.eventType);
  const when = formatWhen(i);
  const venue = i.location ? truncate(i.location.split(',').slice(0, 2).join(',').trim(), 44) : '';
  return h('div', {
    width: '100%', height: '100%', display: 'flex', padding: px(14),
    background: 'linear-gradient(160deg, #fffaf6 0%, #fbe6e3 100%)', fontFamily: 'sans-serif',
  }, h('div', {
    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    border: '2px solid #e6c4bd', borderRadius: px(18),
  }, [
    h('div', { fontSize: px(38), letterSpacing: px(8), color: ROSE, textTransform: 'uppercase', marginBottom: px(18) },
      i.occasion && i.occasion.toLowerCase() !== 'wedding' ? truncate(i.occasion, 18) : 'Save the Date'),
    h('div', { display: 'flex', alignItems: 'flex-start', gap: px(20) }, [
      person(groom, i.groomName || p.p1, p.p1),
      p.couple ? person(bride, i.brideName || p.p2!, p.p2!) : null,
    ].filter(Boolean)),
    when ? h('div', { fontSize: px(22), fontWeight: 700, color: INK, marginTop: px(16) }, when) : null,
    venue ? h('div', { fontSize: px(18), color: '#5b5b5b', marginTop: px(4) }, venue) : null,
  ].filter(Boolean)));
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  // /og/v5/<id>.jpg arrives as f=<id>.jpg.
  const id = q.get('id') || q.get('f')?.replace(/\.(png|jpg)$/, '') || null;
  const invite = isValidId(id) ? await getInvite(id, true) : null;
  const data: Invite = invite || {
    occasion: 'Wedding', eventType: '', groomName: '', brideName: '', date: '', time: '', location: '', groomPhoto: '', bridePhoto: '',
  };
  // Stock groom/bride photos only make sense for wedding-style events.
  const wedding = peopleFor(data.eventType) === peopleFor('wedding');
  const [groom, bride] = await Promise.all([
    loadPhoto(data.groomPhoto, wedding && !invite ? DEFAULT_GROOM : ''),
    loadPhoto(data.bridePhoto, wedding && !invite ? DEFAULT_BRIDE : ''),
  ]);
  const png = await new ImageResponse(card(data, groom, bride) as any, { width: SIZE, height: SIZE }).arrayBuffer();
  // A small JPEG on white, sent whole with its length: WhatsApp's phone app is fussy about large,
  // transparent or streamed preview images, and gives up on slow ones.
  const img = PNG.sync.read(Buffer.from(png));
  const rgba = img.data;
  for (let i = 0; i < rgba.length; i += 4) {
    const a = rgba[i + 3] / 255;
    rgba[i] = rgba[i] * a + 255 * (1 - a);
    rgba[i + 1] = rgba[i + 1] * a + 255 * (1 - a);
    rgba[i + 2] = rgba[i + 2] * a + 255 * (1 - a);
    rgba[i + 3] = 255;
  }
  const jpg = jpeg.encode({ data: rgba, width: img.width, height: img.height }, 84).data;
  return new Response(new Uint8Array(jpg), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Content-Length': String(jpg.byteLength),
      // Kept a day at the edge; the app also warms it when the Share box opens.
      'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
