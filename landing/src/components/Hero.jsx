import Button, { external } from './Button.jsx'
import { whatsappLink } from '../whatsapp.js'

// Top of the page: headline + main order button
export default function Hero() {
  return (
    <header className="relative overflow-hidden px-4 pb-16 pt-14 text-center sm:pt-24">
      {/* Soft rose/gold glow behind the headline */}
      <div className="pointer-events-none absolute inset-x-0 -top-32 mx-auto h-80 max-w-xl rounded-full bg-gradient-to-br from-rose/20 to-gold/20 blur-3xl" />
      <div className="relative mx-auto max-w-2xl">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-gold">❦ Wedding Invitations ❦</p>
        <h1 className="font-serif text-4xl font-bold leading-tight sm:text-6xl">
          Your wedding invitation website for <span className="text-rose">₹29</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">
          One link with your names, date and venue map. Share it on WhatsApp with every guest. Launch offer on the Basic package.
        </p>
        <div className="mt-8">
          <Button href={whatsappLink('Basic (₹29)')} {...external}>
            Get My Invitation for ₹29
          </Button>
          <p className="mt-3 text-sm text-muted">Ready within 24 hours. Pay ₹29 by UPI.</p>
        </div>
      </div>
    </header>
  )
}
