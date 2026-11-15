// Centered serif heading with a thin gold line underneath
export default function SectionHeading({ children }) {
  return (
    <div className="mb-8 text-center">
      <h2 className="font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">
        {children}
      </h2>
      <div className="mx-auto mt-4 h-px w-16 bg-gold" />
    </div>
  )
}
