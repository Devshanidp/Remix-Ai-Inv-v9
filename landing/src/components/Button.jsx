// Reusable rounded button. "solid" = filled rose, "outline" = rose border.
export default function Button({ href, children, variant = 'solid', ...rest }) {
  const base =
    'inline-flex w-full sm:w-auto items-center justify-center rounded-full px-7 py-4 text-base font-semibold transition active:scale-[0.98]'
  const styles =
    variant === 'solid'
      ? 'bg-rose text-white shadow-lg shadow-rose/25 hover:bg-rose-dark'
      : 'border-2 border-rose text-rose hover:bg-rose hover:text-white'
  return (
    <a href={href} className={`${base} ${styles}`} {...rest}>
      {children}
    </a>
  )
}

// Extra props for links that should open WhatsApp in a new tab
export const external = { target: '_blank', rel: 'noopener noreferrer' }
