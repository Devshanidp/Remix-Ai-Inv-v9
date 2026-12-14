import { useEffect, useState } from 'react';
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { buildNikahData, type EventLike } from '../nikah/nikahData';
import EmeraldMunnarTemplate, { type Wish } from './EmeraldMunnarTemplate';

// Connects the Emerald Munnar design to the app: invitation details in, wishes and replies out.
const TZ = { timeZone: 'Asia/Kolkata' } as const;
const lines = (...v: (string | undefined)[]) => v.filter(Boolean).join('\n');

const fromEvent = (e: EventLike) => {
  const bride = e.brideName || 'Bride', groom = e.groomName || 'Groom';
  const [venueName, ...rest] = (e.location || '').split(',').map(s => s.trim());
  const d = buildNikahData({
    brideFull: bride, groomFull: groom,
    eventDateISO: e.date ? `${e.date}T${e.time || '00:00'}:00+05:30` : '',
    venueName, venuePlace: rest.join(', '),
  });
  const date = d.eventDateISO ? new Date(d.eventDateISO) : null;
  const part = (o: Intl.DateTimeFormatOptions) => date ? date.toLocaleDateString('en-GB', { ...TZ, ...o }) : '';
  const brideFamily = lines(e.brideParents && `Daughter of\n${e.brideParents}`, e.brideHouse, e.brideGrandparents);
  const groomFamily = lines(e.groomParents && `Son of\n${e.groomParents}`, e.groomHouse);
  return {
    brideName: bride, groomName: groom,
    eventDay: part({ weekday: 'long' }), eventDate: part({ day: 'numeric' }), eventMonth: part({ month: 'long' }), eventYear: part({ year: 'numeric' }),
    eventTime: e.time ? d.timeRange : '',
    isoTimestamp: d.eventDateISO,
    quoteText: 'And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquillity with them, and He has put love and mercy between your hearts.',
    quoteAuthor: "Qur'an, Ar-Rum 30:21",
    invitationBody: lines(`With the blessings of our families, we invite you to join us for the wedding of ${bride} and ${groom}.`, e.sharingHappiness && `Sharing the happiness: ${e.sharingHappiness}`),
    venueName: d.venueName, venueAddress: d.venuePlace, mapsUrl: d.mapsUrl,
    brideFamilyTitle: brideFamily && bride, brideFamilyDetails: brideFamily,
    groomFamilyTitle: groomFamily && groom, groomFamilyDetails: groomFamily,
    showTopCalligraphy: true, couplePhoto: e.bannerImage,
  };
};

export default function MunnarInvite({ event, inviteId, showRsvp, showMusic }: { event: EventLike; inviteId?: string | null; showRsvp: boolean; showMusic: boolean }) {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!inviteId) { setLive(false); return; }
    setLive(true);
    return onSnapshot(query(collection(db, 'invitations', inviteId, 'wishes'), orderBy('createdAt', 'desc'), limit(60)), snap => setWishes(snap.docs.map(x => {
      const v = x.data();
      return { id: x.id, name: String(v.name || ''), message: String(v.text || ''), timestamp: v.createdAt instanceof Timestamp ? v.createdAt.toMillis() : Date.now() };
    })), () => setLive(false));
  }, [inviteId]);
  return (
    <EmeraldMunnarTemplate
      data={fromEvent(event)}
      audioSrc={event.musicUrl}
      showMusic={showMusic} showRsvp={showRsvp} showGuestbook={showRsvp}
      initialWishes={wishes}
      onWishSubmit={live && inviteId ? async (w: Wish) => (await addDoc(collection(db, 'invitations', inviteId, 'wishes'), { name: w.name, text: w.message, createdAt: serverTimestamp() })).id : undefined}
      wishNote={live ? '' : 'Preview: messages stay on this device until the invitation is shared.'}
      onRsvpSubmit={inviteId ? async r => {
        await addDoc(collection(db, 'invitations', inviteId, 'rsvps'), { name: r.name, attending: r.attending ? 'yes' : 'no', guests: r.guestCount, dietary: '', timestamp: Date.now() });
      } : undefined}
      rsvpNote={inviteId ? '' : 'Preview only: replies are saved once the invitation is shared.'}
    />
  );
}
