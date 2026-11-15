import SectionHeading from './SectionHeading.jsx'
import Button, { external } from './Button.jsx'
import { whatsappLink } from '../whatsapp.js'

// The three packages. Edit prices or features here.
const plans = [
  {
    name: 'Basic',
    price: '₹29',
    note: 'launch offer',
    features: ['1 ready design', 'Names, date, venue map', 'Wedding function only', 'Our logo shown'],
    button: 'Order Basic for ₹29',
    highlight: true, // rose border + filled button
  },
  {
    name: 'Standard',
    price: '₹899',
    features: ['Choice of designs', 'Names, date, venue map', 'All functions listed', 'Photo gallery', 'Countdown', 'Logo removed'],
    button: 'Order Standard',
  },
  {
    name: 'Premium',
    price: '₹1,499',
    features: ['Custom colours and design', 'Everything in Standard', 'RSVP with guest count'],
    button: 'Order Premium',
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className="px-4 py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeading>Launch offer: Basic for ₹29</SectionHeading>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`flex flex-col rounded-3xl bg-white p-6 shadow-sm ${
                p.highlight ? 'border-2 border-rose' : 'border border-gold/30'
              }`}
            >
              <h3 className="font-serif text-2xl font-semibold">{p.name}</h3>
              <p className="mt-2">
                <span className="font-serif text-4xl font-bold text-rose">{p.price}</span>
                {p.note && <span className="ml-2 text-sm text-gold">({p.note})</span>}
              </p>
              <ul className="my-6 flex-1 space-y-2">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2 text-muted">
                    <span className="text-gold">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Button href={whatsappLink(`${p.name} (${p.price})`)} variant={p.highlight ? 'solid' : 'outline'} {...external}>
                {p.button}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
