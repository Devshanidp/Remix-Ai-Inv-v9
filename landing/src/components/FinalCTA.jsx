import { external } from './Button.jsx'
import { whatsappLink } from '../whatsapp.js'

// Last push at the bottom of the page (rose background, white button)
export default function FinalCTA() {
  return (
    <section className="bg-gradient-to-br from-rose to-rose-dark px-4 py-16 text-center text-white">
      <div className="mx-auto max-w-xl">
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl">Send your invitation tonight</h2>
        <p className="mt-4 text-lg text-white/85">
          Tell us your names and your date. We'll build the page and send you the link.
        </p>
        <a
          href={whatsappLink('Basic (₹29)')}
          {...external}
          className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-white px-7 py-4 font-semibold text-rose shadow-lg transition hover:bg-cream sm:w-auto"
        >
          Get My Invitation for ₹29
        </a>
      </div>
    </section>
  )
}
