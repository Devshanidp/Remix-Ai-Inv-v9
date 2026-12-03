// Who an invitation is about, per occasion. The data fields keep their original
// names (groomName/brideName/...): "groom*" = first person, "bride*" = second.
// No dependencies, so the link-preview API functions can import it too.

export interface People {
  couple: boolean;          // two people (bride & groom style) vs one person / family
  p1: string;               // role label of the first person
  p2?: string;              // role label of the second person (couple events only)
  p1Ask: string;            // chat question for the first name
  p2Ask?: string;
  p1Ex: string;             // sample name (placeholder + design demo)
  p2Ex?: string;
  parents: boolean;         // ask for parents' names
  p1Photo: string;          // chat prompt for the first person's photo
  p2Photo?: string;
  galleryWho: string;       // "of the couple", "of the family"...
  cardTop: string;          // small line above the names on card designs
  feast: string;            // heading above the food menu
  scheduleEx: string;
  askEventName?: boolean;   // "Other events": ask what the event is called first
}

const COUPLE: People = {
  couple: true,
  p1: 'Groom', p2: 'Bride',
  p1Ask: "Let's begin! What is the Groom's name?", p2Ask: "And what is the Bride's name?",
  p1Ex: 'Rahul', p2Ex: 'Anjali',
  parents: true,
  p1Photo: 'Awesome! Now, please upload a handsome picture of the Groom.',
  p2Photo: 'Lovely! Now, please upload a beautiful picture of the Bride.',
  galleryWho: 'of the couple',
  cardTop: 'Together with their families',
  feast: 'The Wedding Feast',
  scheduleEx: '10 AM: Baraat, 12 PM: Wedding',
};

const PEOPLE: Record<string, People> = {
  wedding: COUPLE,
  betrothal: COUPLE,
  haldi: COUPLE,
  reception: COUPLE,
  birthday: {
    couple: false,
    p1: 'Birthday Star',
    p1Ask: "Let's begin! Whose birthday are we celebrating?",
    p1Ex: 'Aarav',
    parents: false,
    p1Photo: 'Lovely! Please upload a photo of the birthday star.',
    galleryWho: 'of the birthday star',
    cardTop: 'Join us to celebrate',
    feast: 'The Party Menu',
    scheduleEx: '5 PM: Cake cutting, 6 PM: Games, 7 PM: Dinner',
  },
  babyshower: {
    couple: true,
    p1: 'Mom-to-be', p2: 'Dad-to-be',
    p1Ask: "Let's begin! What is the Mom-to-be's name?", p2Ask: "And the Dad-to-be's name?",
    p1Ex: 'Meera', p2Ex: 'Arjun',
    parents: false,
    p1Photo: 'Lovely! Please upload a photo of the Mom-to-be.',
    p2Photo: 'And a photo of the Dad-to-be.',
    galleryWho: 'of the parents-to-be',
    cardTop: 'Join us for a baby shower honouring',
    feast: 'The Menu',
    scheduleEx: '11 AM: Welcome, 12 PM: Games, 1 PM: Lunch',
  },
  housewarming: {
    couple: false,
    p1: 'Hosts',
    p1Ask: "Let's begin! Who is hosting? (e.g. The Nair Family)",
    p1Ex: 'The Nair Family',
    parents: false,
    p1Photo: 'Lovely! Please upload a photo of the family or the new home.',
    galleryWho: 'of the new home',
    cardTop: 'Please join us at the housewarming of',
    feast: 'The Menu',
    scheduleEx: '7 AM: Griha Pravesh Pooja, 12 PM: Lunch',
  },
  other: {
    couple: false,
    p1: 'Host',
    p1Ask: 'Who is hosting the event?',
    p1Ex: 'Priya',
    parents: false,
    p1Photo: 'Lovely! Please upload a photo of the host.',
    galleryWho: 'for the event',
    cardTop: "You're invited by",
    feast: 'The Menu',
    scheduleEx: '6 PM: Welcome, 7 PM: Dinner',
    askEventName: true,
  },
};

// Old invitations have no eventType: they are all wedding-style.
export const peopleFor = (eventType?: string): People => PEOPLE[eventType || ''] || COUPLE;

// "Rahul & Anjali", or just "Aarav" for one-person events.
export const displayNames = (p: People, name1: string, name2: string) =>
  p.couple ? `${name1 || p.p1} & ${name2 || p.p2}` : name1 || p.p1;
