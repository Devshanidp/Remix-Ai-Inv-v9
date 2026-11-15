import SectionHeading from './SectionHeading.jsx'

// Each feature: an icon, a bold title and a short line of text
const features = [
  { icon: '📍', title: 'Venue with Google Maps.', text: 'One tap opens directions to the hall.' },
  { icon: '🗓️', title: 'Every function listed.', text: 'Mehndi, wedding and reception, each with its date and time.' },
  { icon: '📸', title: 'Your photos.', text: 'A gallery of the two of you at the top of the page.' },
  { icon: '⏳', title: 'Countdown to the day.', text: 'Guests see how many days are left each time they open it.' },
  { icon: '✅', title: 'RSVP.', text: 'Guests confirm, and you see the count.' },
]

export default function Features() {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <SectionHeading>Everything your guests ask about, on one page</SectionHeading>
        <ul className="grid gap-4 sm:grid-cols-2">
          {features.map((f) => (
            <li key={f.title} className="flex gap-4 rounded-2xl border border-gold/20 bg-white/70 p-5">
              <span className="text-2xl" aria-hidden="true">{f.icon}</span>
              <p className="leading-relaxed">
                <strong className="font-semibold">{f.title}</strong>{' '}
                <span className="text-muted">{f.text}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
