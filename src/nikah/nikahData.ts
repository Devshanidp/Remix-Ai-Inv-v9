// Data for the Cloud Nikah template. Built either from the app's invitation data
// (fromEventData) or from the stand-alone sample couple in config.ts (fromConfig).
import { config } from './config';
import { filmStill, filmVideo } from '../FilmLoop';

export interface NikahData {
  brideShort: string; groomShort: string;
  brideFull: string; groomFull: string;
  brideTitle: string; groomTitle: string;     // e.g. "DR."; empty = hidden
  eventDateISO: string;                       // with timezone; empty = no countdown
  dayText: string; timeRange: string; mainTime: string;
  venueName: string; venuePlace: string; mapsUrl: string;
  brideParents: string; brideHouse: string; brideGrandparents: string;
  groomParents: string; groomHouse: string; sharingHappiness: string;
  marqueeItems: string[];
  coverImage: string; heroVideo: string; heroPoster: string; song: string;
  calendarUrl: string; title: string; credit: string;
}

const TITLE = /^(dr|adv|er|prof|mr|mrs|ms)\.?\s+/i;
const splitTitle = (name: string) => {
  const m = name.trim().match(TITLE);
  return m ? { title: m[1].toUpperCase() + '.', name: name.trim().slice(m[0].length) } : { title: '', name: name.trim() };
};
const firstWord = (n: string) => (n.split(/\s+/)[0] || '').toUpperCase();
const ymdUTC = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

type Partial_ = Partial<NikahData> & { brideFull: string; groomFull: string };

// Fills every derived field (short names, titles, day text, maps link, calendar link, marquee).
export const buildNikahData = (p: Partial_): NikahData => {
  const b = splitTitle(p.brideFull), g = splitTitle(p.groomFull);
  const date = p.eventDateISO ? new Date(p.eventDateISO) : null;
  const ok = date && !isNaN(date.getTime());
  const tz = { timeZone: 'Asia/Kolkata' } as const;
  const dayText = p.dayText || (ok ? `${date!.toLocaleDateString('en-GB', { ...tz, weekday: 'long' })} · ${date!.toLocaleDateString('en-GB', { ...tz, day: 'numeric', month: 'long', year: 'numeric' })}` : '');
  const time = ok ? date!.toLocaleTimeString('en-US', { ...tz, hour: 'numeric', minute: '2-digit' }) : '';
  const venueName = p.venueName || '', venuePlace = p.venuePlace || '';
  const where = [venueName, venuePlace].filter(Boolean).join(', ');
  const brideShort = p.brideShort || firstWord(b.name), groomShort = p.groomShort || firstWord(g.name);
  const title = `${brideShort.charAt(0) + brideShort.slice(1).toLowerCase()} & ${groomShort.charAt(0) + groomShort.slice(1).toLowerCase()} Wedding`;
  const calendarUrl = ok ? 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: title,
    dates: `${ymdUTC(date!)}/${ymdUTC(new Date(date!.getTime() + 3.5 * 36e5))}`,
    location: where, details: p.mainTime || '',
  }).toString() : '';
  const houseTown = (h?: string) => (h || '').split(',').pop()!.trim();
  return {
    brideShort, groomShort,
    brideFull: b.name, groomFull: g.name,
    brideTitle: p.brideTitle ?? b.title, groomTitle: p.groomTitle ?? g.title,
    eventDateISO: ok ? p.eventDateISO! : '',
    dayText,
    timeRange: p.timeRange || time,
    mainTime: p.mainTime || (time ? `Nikah at ${time}` : ''),
    venueName, venuePlace,
    mapsUrl: p.mapsUrl || (where ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}` : ''),
    brideParents: p.brideParents || '', brideHouse: p.brideHouse || '', brideGrandparents: p.brideGrandparents || '',
    groomParents: p.groomParents || '', groomHouse: p.groomHouse || '', sharingHappiness: p.sharingHappiness || '',
    marqueeItems: p.marqueeItems?.length ? p.marqueeItems : [
      b.name.split(/\s+/)[0], g.name.split(/\s+/)[0], dayText && `Wedding · ${dayText.split('·').pop()!.trim()}`,
      venueName, venuePlace, houseTown(p.brideHouse), houseTown(p.groomHouse),
    ].filter((x, i, a): x is string => !!x && a.indexOf(x) === i),
    coverImage: p.coverImage || '', heroVideo: p.heroVideo || '', heroPoster: p.heroPoster || '', song: p.song || '',
    calendarUrl, title, credit: p.credit || 'Made with love by Invitation',
  };
};

// The sample couple used by /nikah.
export const fromConfig = (): NikahData => buildNikahData({
  ...config,
  mainTime: config.nikahTime,
  coverImage: config.assets.gateBg, heroVideo: config.assets.heroVideo,
  heroPoster: config.assets.heroPoster, song: config.assets.song,
});

// The app's invitation data (chat answers). Extra Nikah fields are optional and hidden when empty.
export interface EventLike {
  brideName: string; groomName: string; brideParents: string; groomParents: string;
  date: string; time: string; location: string; bannerImage: string; musicUrl: string;
  brideHouse?: string; groomHouse?: string; brideGrandparents?: string; sharingHappiness?: string;
}
export const fromEventData = (e: EventLike, fallbackCover: string, film?: string): NikahData => {
  const [venueName, ...rest] = (e.location || '').split(',').map(s => s.trim());
  const iso = e.date ? `${e.date}T${e.time || '00:00'}:00+05:30` : '';
  const cover = e.bannerImage || (film ? filmStill(film) : fallbackCover);
  return buildNikahData({
    brideFull: e.brideName || 'Bride', groomFull: e.groomName || 'Groom',
    eventDateISO: iso,
    venueName: venueName || '', venuePlace: rest.join(', '),
    brideParents: e.brideParents, groomParents: e.groomParents,
    brideHouse: e.brideHouse, groomHouse: e.groomHouse,
    brideGrandparents: e.brideGrandparents, sharingHappiness: e.sharingHappiness,
    coverImage: cover, heroPoster: cover, heroVideo: film ? filmVideo(film) : '',
    song: e.musicUrl,
  });
};
