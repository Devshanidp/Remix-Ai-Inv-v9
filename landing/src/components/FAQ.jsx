import SectionHeading from './SectionHeading.jsx'

// Questions and answers. <details> opens/closes on tap with no extra code.
const faqs = [
  { q: 'Why is Basic only ₹29?', a: "It's our launch price. You get one design with your names, date and venue map." },
  { q: 'How fast will I get my invitation?', a: 'Within 24 hours of sending your details.' },
  { q: 'Can I change the date or venue later?', a: 'Yes. Message us on WhatsApp and we update the same link.' },
  { q: 'Can I upgrade after buying Basic?', a: 'Yes. Your link stays the same, and we add the extra features to it.' },
  { q: 'How do I pay?', a: 'By UPI, after you confirm your details.' },
]

export default function FAQ() {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-2xl">
        <SectionHeading>Frequently asked questions</SectionHeading>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-gold/30 bg-white p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q}
                <span className="text-xl text-rose transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
