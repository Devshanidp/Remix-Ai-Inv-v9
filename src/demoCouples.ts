// Made-up names for the design demos ("Same design for 7 couples"), and the sample details that go with them.
import { SAMPLE_COUPLE, type DesignStyle } from './templates';
import { displayNames, peopleFor } from './people';

export interface DemoCouple { p1: string; p2: string; parents1?: string; parents2?: string; location: string }

const c = (p1: string, p2: string, parents1: string, parents2: string, location: string): DemoCouple =>
  ({ p1, p2, parents1: parents1 && `Mr. & Mrs. ${parents1}`, parents2: parents2 && `Mr. & Mrs. ${parents2}`, location });
const host = (p1: string, location: string, p2 = ''): DemoCouple => ({ p1, p2, location });

const HINDU = [
  c('Rahul', 'Anjali', 'Kumar', 'Nair', 'Lakeside Convention Centre, Kochi'),
  c('Arjun', 'Meenakshi', 'Menon', 'Pillai', 'Temple View Hall, Thrissur'),
  c('Vishnu', 'Lakshmi', 'Iyer', 'Subramaniam', 'Sree Mandapam, Madurai'),
  c('Dr. Karthik', 'Dr. Divya', 'Raman', 'Krishnan', 'Garden Palace, Chennai'),
  c('Rohan', 'Priya', 'Sharma', 'Verma', 'Royal Haveli, Jaipur'),
  c('Aditya', 'Sneha', 'Reddy', 'Rao', 'Pearl Gardens, Hyderabad'),
  c('Nikhil', 'Gayathri', 'Varma', 'Warrier', 'Riverside Hall, Palakkad'),
];
const COUPLES: Partial<Record<DesignStyle, DemoCouple[]>> = {
  nikah: [
    c('Kabeer', 'Fidha', 'Siddic', 'Salim', 'Palace Convention Centre, Kochi'),
    c('Ameen', 'Ayesha', 'Rasheed', 'Basheer', 'Crescent Hall, Kozhikode'),
    c('Zayan', 'Hiba', 'Nazar', 'Hameed', 'Pearl Auditorium, Malappuram'),
    c('Dr. Rayan', 'Dr. Mariyam', 'Kareem', 'Latheef', 'Garden Convention Centre, Kannur'),
    c('Faris', 'Nehla', 'Ashraf', 'Jabbar', 'Royal Hall, Thrissur'),
    c('Imran', 'Safa', 'Yusuf', 'Majeed', 'Lakeview Hall, Alappuzha'),
    c('Bilal', 'Zahra', 'Haris', 'Anwar', 'Grand Auditorium, Palakkad'),
  ],
  christian: [
    c('Daniel', 'Maria', 'Thomas', 'Joseph', "St. Mary's Church, Kochi"),
    c('Emil', 'Anna', 'George', 'Mathew', "St. Thomas Church, Kottayam"),
    c('Joel', 'Rachel', 'Varghese', 'Philip', 'Holy Cross Church, Thrissur'),
    c('Dr. Kevin', 'Dr. Sarah', 'Jacob', 'Abraham', 'Grace Chapel, Bengaluru'),
    c('Alan', 'Treesa', 'Paul', 'Antony', "St. Joseph's Church, Alappuzha"),
    c('Noel', 'Elizabeth', 'Kurian', 'Cherian', 'Sacred Heart Church, Goa'),
    c('Ryan', 'Liya', 'Simon', 'Sebastian', "St. George's Church, Kollam"),
  ],
  hindu: HINDU,
};
const EVENT_HOSTS: Record<string, DemoCouple[]> = {
  birthday: [host('Aarav', 'Party House, Kochi'), host('Zoya', 'Sky Lounge, Kozhikode'), host('Ishaan', 'Garden Cafe, Bengaluru'), host('Evelyn', 'The Playroom, Thrissur'), host('Diya', 'Rainbow Hall, Chennai'), host('Adam', 'Beach House, Alappuzha'), host('Grandma Leela', 'Family Home, Palakkad')],
  babyshower: [host('Meera', 'Garden Hall, Kochi', 'Arjun'), host('Hiba', 'Pearl Hall, Kozhikode', 'Zayan'), host('Anna', 'The Terrace, Kottayam', 'Emil'), host('Sneha', 'Lotus Hall, Hyderabad', 'Aditya'), host('Liya', 'Lake House, Kollam', 'Ryan')],
  housewarming: [host('The Nair Family', 'Lotus Villa, Kochi'), host('The Rasheed Family', 'Green Villa, Kozhikode'), host('The Thomas Family', 'Hill House, Kottayam'), host('The Sharma Family', 'Sunrise Villa, Bengaluru'), host('The Reddy Family', 'Palm Grove, Hyderabad')],
  other: [host('Priya', 'City Hall, Kochi'), host('Rohan', 'The Terrace, Bengaluru'), host('Ayesha', 'Pearl Hall, Kozhikode'), host('Daniel', 'Lake House, Alappuzha'), host('The Alumni Club', 'College Auditorium, Thrissur')],
};

const isWedding = (eventType: string) => peopleFor(eventType) === peopleFor('wedding');

export const demoCouples = (eventType: string, style?: DesignStyle): DemoCouple[] =>
  isWedding(eventType) ? COUPLES[style as DesignStyle] || HINDU : EVENT_HOSTS[eventType] || EVENT_HOSTS.other;

export const coupleLabel = (eventType: string, x: DemoCouple) => displayNames(peopleFor(eventType), x.p1, x.p2);

// Invitation fields for one sample couple. Dates are always some weeks ahead, so countdowns keep running.
export const demoData = (eventType: string, style: DesignStyle | undefined, index: number) => {
  const list = demoCouples(eventType, style);
  const i = list[index] ? index : 0;
  const x = list[i];
  const d = new Date();
  d.setDate(d.getDate() + 45 + i * 9);
  const pad = (n: number) => String(n).padStart(2, '0');
  const sample = isWedding(eventType) && style ? SAMPLE_COUPLE[style]?.data : undefined;
  return {
    ...sample,
    groomName: x.p1, brideName: x.p2, location: x.location,
    groomParents: x.parents1 || '', brideParents: x.parents2 || '',
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
  };
};

// The address shown inside the demo phone: the design exactly as a guest sees it.
export const showUrl = (templateId: string, eventType: string, index: number) =>
  templateId === 'cloud-nikah' && index === 0 && isWedding(eventType)
    ? '/nikah?show=1'
    : `/?show=${encodeURIComponent(templateId)}&event=${encodeURIComponent(eventType)}&c=${index}`;
