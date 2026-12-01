/**
 * Liturgical structure recognition for imported verse text. This is separate
 * from pitch interpretation and modal analysis: it only labels Gloria Patri
 * and termination metadata, and never generates a melody.
 */

export interface LiturgicalVerse {
  number: number | null
  /** Plain text with TeX markup and termination mnemonics removed. */
  text: string
  /** Original imported verse, kept for traceability. */
  source: string
}

export interface LiturgicalPhrase {
  text: string
  source: string
}

export interface GloriaPatriSection {
  /** Present phrases: Gloria Patri and/or Sicut erat. */
  phrases: LiturgicalPhrase[]
  /** True when both textual phrases of the Gloria are present. */
  complete: boolean
}

export interface TerminationInfo {
  status: 'resolved' | 'unresolved'
  /** EUOUAE mnemonic found in the source, if any. */
  euouae: string | null
  /** Explicit termination variants, preserved even when unresolved. */
  variants: string[]
  /** The chosen variant when exactly one is explicit. */
  selected: string | null
  reason?: string
}

export interface LiturgicalStructure {
  verses: LiturgicalVerse[]
  gloriaPatri: GloriaPatriSection | null
  termination: TerminationInfo
}

const GLORIA_START = 'gloria patri'
const SICUT_START = 'sicut erat'

function stripTexMarkup(source: string) {
  return source
    .replace(/\\[a-zA-Z]+\*?(?:\{([^{}]*)\})?/g, (_, group) => group ?? '')
    .replace(/\$[^$]*\$/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/\\/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeLatin(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractNumber(text: string) {
  const match = /^\s*(\d+)\.\s*/.exec(text)
  return match ? Number(match[1]) : null
}

function withoutNumber(text: string) {
  return text.replace(/^\s*\d+\.\s*/, '').trim()
}

/**
 * Split imported GregorioTeX verses on `\\`. The text keeps the original
 * markup in `source`; `text` is only the readable content.
 */
export function splitImportedVerses(source: string | null | undefined) {
  if (!source) return []
  return source
    .split(/\\\\/)
    .map((verse) => verse.trim())
    .filter(Boolean)
}

export function resolveTermination(input: {
  euouae?: string | null
  variants?: string[]
}): TerminationInfo {
  const euouae = input.euouae ?? null
  const variants = (input.variants ?? []).filter(Boolean)

  if (variants.length === 1) {
    return {
      status: 'resolved',
      euouae,
      variants,
      selected: variants[0],
    }
  }

  if (variants.length > 1) {
    return {
      status: 'unresolved',
      euouae,
      variants,
      selected: null,
      reason:
        'Multiple termination variants are explicit; the source does not choose one.',
    }
  }

  return {
    status: 'unresolved',
    euouae,
    variants,
    selected: null,
    reason: euouae
      ? 'An EUOUAE marker is present, but no termination formula is encoded.'
      : 'No termination information is encoded in the source.',
  }
}

export function analyzeLiturgicalText(
  source: string | null | undefined,
  options?: { terminationVariants?: string[] },
): LiturgicalStructure {
  const verses: LiturgicalVerse[] = []
  const phrases: LiturgicalPhrase[] = []
  let euouae: string | null = null

  for (const raw of splitImportedVerses(source)) {
    const plain = stripTexMarkup(raw)
    if (!plain) continue

    const number = extractNumber(plain)
    let text = withoutNumber(plain)

    const marker = /\beuouae\b/i.exec(text)
    if (marker) {
      euouae = euouae ?? marker[0]
      // EUOUAE names a termination formula; it is never sung as a syllable.
      text = text.replace(/\s*\beuouae\b\s*/gi, ' ').replace(/\s+/g, ' ').trim()
    }

    const key = normalizeLatin(text)
    if (key.startsWith(GLORIA_START) || key.startsWith(SICUT_START)) {
      phrases.push({ text, source: raw })
    } else {
      verses.push({ number, text, source: raw })
    }
  }

  const complete =
    phrases.some((phrase) =>
      normalizeLatin(phrase.text).startsWith(GLORIA_START),
    ) &&
    phrases.some((phrase) =>
      normalizeLatin(phrase.text).startsWith(SICUT_START),
    )

  return {
    verses,
    gloriaPatri:
      phrases.length > 0 ? { phrases, complete } : null,
    termination: resolveTermination({
      euouae,
      variants: options?.terminationVariants,
    }),
  }
}
