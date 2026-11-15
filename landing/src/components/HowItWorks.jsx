import SectionHeading from './SectionHeading.jsx'

// The three ordering steps
const steps = [
  { title: 'Pick a package.', text: 'Start with Basic at ₹29, or choose Standard or Premium.' },
  { title: 'Send your details on WhatsApp.', text: 'Names, dates, venue and photos.' },
  { title: 'Get your link.', text: 'We send it within 24 hours. Forward it to your guests.' },
]

export default function HowItWorks() {
  return (
    <section className="bg-cream-dark px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <SectionHeading>Three steps from order to sharing</SectionHeading>
        <ol className="grid gap-8 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="text-center">
              {/* Numbered gold circle */}
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold font-serif text-xl text-gold">
                {i + 1}
              </div>
              <p className="font-semibold">{s.title}</p>
              <p className="mt-1 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
