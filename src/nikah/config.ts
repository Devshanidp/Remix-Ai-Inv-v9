// Nikah template: all couple content lives here. Edit this one file for a new couple.
export const config = {
  brideShort: 'FIDHA',
  groomShort: 'KABEER',
  brideFull: 'Dr. Fidha Jasmine',
  groomFull: 'Dr. Ahammadul Kabeer',
  eventDateISO: '2026-12-24T11:30:00+05:30',
  dayText: 'Thursday · 24 December 2026',
  timeRange: '11:30 AM to 3:00 PM',
  nikahTime: 'Nikah at 11:30 AM',
  venueName: 'Taj Palace Convention Centre',
  venuePlace: 'Nariparambu',
  brideParents: 'Mr. Salim T.T & Mrs. Sareena Salim',
  brideHouse: 'Thozhuvan Thurayil House, Ponnani',
  brideGrandparents: 'Granddaughter of Hamzha Haji (Late) & Mohammed Haji',
  groomParents: 'Mr. M.K Siddic & Mrs. Fabeena Siddic',
  groomHouse: 'Mecherikunnath House, Cheruthuruthy',
  sharingHappiness: 'Dr. Mohammed Favas & Hanan',
  marqueeItems: ['Fidha', 'Kabeer', 'Wedding · 24 December 2026', 'Taj Palace Convention Centre', 'Nariparambu', 'Ponnani', 'Cheruthuruthy'],
  // Google Apps Script web-app URL for RSVP (see docs/nikah-apps-script.gs). Empty = demo mode.
  SHEETS_URL: '',
  // Live wishes use the app's Firebase project. Set false for local demo mode.
  FIREBASE_WISHES: true,
  wishesCollection: 'wishes',
  calendar: { start: '20261224T060000Z', end: '20261224T093000Z', title: 'Fidha & Kabeer Wedding' },
  assets: {
    gateBg: '/films/cloud-nikah.jpg',
    heroVideo: '/films/cloud-nikah.mp4',
    heroPoster: '/films/cloud-nikah.jpg',
    song: '/nikah/song.mp3',
  },
  credit: 'Made with love by Invitation',
};
