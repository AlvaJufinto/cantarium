type SectionHeadingProps = {
  eyebrow?: string
  title: string
  description?: string
  level?: 'h1' | 'h2'
  className?: string
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  level = 'h2',
  className = '',
}: SectionHeadingProps) {
  const Heading = level

  return (
    <div className={className}>
      {eyebrow && (
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-burgundy">
          <span aria-hidden className="h-px w-6 bg-gold" />
          {eyebrow}
        </p>
      )}
      <Heading
        className={`mt-3 font-serif leading-tight text-charcoal ${
          level === 'h1' ? 'text-4xl' : 'text-2xl'
        }`}
      >
        {title}
      </Heading>
      {description && (
        <p className="mt-3 max-w-2xl leading-relaxed text-ink-secondary">
          {description}
        </p>
      )}
    </div>
  )
}
