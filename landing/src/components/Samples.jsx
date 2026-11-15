import SectionHeading from './SectionHeading.jsx'
import Button from './Button.jsx'

// Sample invitation link. Replace "#" with the real sample URL later.
export default function Samples() {
  return (
    <section className="bg-cream-dark px-4 py-16 text-center">
      <div className="mx-auto max-w-2xl">
        <SectionHeading>See one before you order</SectionHeading>
        <p className="mb-8 text-lg text-muted">
          Open a sample invitation on your phone, the way your guests will see it.
        </p>
        <Button href="#" variant="outline">View Sample Invitation</Button>
      </div>
    </section>
  )
}
