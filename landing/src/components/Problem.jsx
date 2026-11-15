import SectionHeading from './SectionHeading.jsx'

// Why printed cards fall short
export default function Problem() {
  return (
    <section className="bg-cream-dark px-4 py-16">
      <div className="mx-auto max-w-2xl">
        <SectionHeading>Printed cards reach some guests. A link reaches all of them.</SectionHeading>
        <p className="text-center text-lg leading-relaxed text-muted">
          Cards have to be printed, counted and couriered, and somebody always gets missed. A photo of the card gets buried in the family group by evening. Then the calls start: "Where is the hall? What time is the reception?"
        </p>
      </div>
    </section>
  )
}
