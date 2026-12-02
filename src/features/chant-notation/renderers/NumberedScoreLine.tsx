import type { Translate } from '../../../i18n/useI18n'
import type { TranslationKey } from '../../../i18n'
import { useI18n } from '../../../i18n/useI18n'
import type { NumberedNote, NumberedScoreLine } from '../types/notation.ts'

const ACCIDENTAL_SYMBOL: Record<NonNullable<NumberedNote['accidental']>, string> = {
  'double-flat': '♭♭',
  flat: '♭',
  natural: '♮',
  sharp: '♯',
  'double-sharp': '♯♯',
}

const ACCIDENTAL_KEY: Record<
  NonNullable<NumberedNote['accidental']>,
  TranslationKey
> = {
  'double-flat': 'notation.accidental.doubleFlat',
  flat: 'notation.accidental.flat',
  natural: 'notation.accidental.natural',
  sharp: 'notation.accidental.sharp',
  'double-sharp': 'notation.accidental.doubleSharp',
}

function octaveLabel(octave: number, t: Translate) {
  if (octave === 0) return ''
  const direction =
    octave > 0 ? t('notation.octaveAbove') : t('notation.octaveBelow')
  const amount = Math.abs(octave)
  return `${
    amount === 1
      ? t('notation.oneOctave')
      : t('notation.nOctaves', { count: amount })
  } ${direction}`
}

function noteLabel(note: NumberedNote, t: Translate) {
  const accidental = note.accidental
    ? `${t(ACCIDENTAL_KEY[note.accidental])} `
    : ''
  const octave = octaveLabel(note.octave, t)
  return `${accidental}${t('notation.degree', {
    degree: note.degree,
  })}${octave ? `, ${octave}` : ''}`
}

function OctaveDots({ count }: { count: number }) {
  if (count === 0) return <span aria-hidden="true" className="h-1.5" />

  return (
    <span
      aria-hidden="true"
      className="flex h-1.5 items-center gap-0.5 text-charcoal"
    >
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="size-1 rounded-full bg-current" />
      ))}
    </span>
  )
}

function NoteGlyph({ note }: { note: NumberedNote }) {
  const { t } = useI18n()
  const accidental = note.accidental ? ACCIDENTAL_SYMBOL[note.accidental] : ''
  const label = noteLabel(note, t)

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="inline-flex flex-col items-center"
    >
      <OctaveDots count={note.octave > 0 ? note.octave : 0} />
      <span
        aria-hidden="true"
        className="whitespace-nowrap font-serif text-[1.1rem] leading-none text-charcoal"
      >
        {accidental && (
          <span className="mr-[0.03em] text-[0.78em]">{accidental}</span>
        )}
        {note.degree}
      </span>
      <OctaveDots count={note.octave < 0 ? -note.octave : 0} />
    </span>
  )
}

function BoundaryGlyph({ boundary }: { boundary: 'short' | 'major' }) {
  const { t } = useI18n()
  const mark = boundary === 'short' ? "'" : '||'
  return (
    <span
      role="img"
      aria-label={
        boundary === 'short'
          ? t('notation.shortPause')
          : t('notation.majorBoundary')
      }
      className="inline-flex flex-col items-center pl-0.5"
    >
      <span aria-hidden="true" className="h-1.5" />
      <span
        aria-hidden="true"
        className="font-serif text-[1.1rem] leading-none text-charcoal"
      >
        {mark}
      </span>
      <span aria-hidden="true" className="h-1.5" />
    </span>
  )
}

export default function NumberedScoreLine({
  line,
}: {
  line: NumberedScoreLine
}) {
  const lastIndex = line.syllables.length - 1

  return (
    <div className="break-inside-avoid">
      <div className="flex flex-wrap items-start">
        {line.syllables.map((syllable, syllableIndex) => (
          <div
            key={syllableIndex}
            className={`flex max-w-full flex-col ${
              syllable.hyphen ? 'mr-1' : 'mr-4'
            }`}
          >
            <div className="flex max-w-full flex-wrap items-start gap-x-2 gap-y-1">
              {syllable.neumes.map((neume, neumeIndex) => (
                <div
                  key={neumeIndex}
                  className={`inline-flex max-w-full flex-wrap items-start justify-center gap-x-1.5 border-t pt-0.5 ${
                    neume.notes.length > 1
                      ? 'border-charcoal/40'
                      : 'border-transparent'
                  }`}
                >
                  {neume.notes.map((note, noteIndex) => (
                    <NoteGlyph key={noteIndex} note={note} />
                  ))}
                </div>
              ))}
              {syllableIndex === lastIndex && line.boundary !== 'none' && (
                <BoundaryGlyph boundary={line.boundary} />
              )}
            </div>
            {syllable.text && (
              <div className="mt-1.5 text-left font-serif text-[0.95rem] leading-tight text-charcoal">
                {syllable.text}
                {syllable.hyphen && <span aria-hidden="true">-</span>}
              </div>
            )}
            {syllable.annotations.length > 0 && (
              <div className="mt-0.5 text-left font-serif text-xs italic leading-snug text-ink-secondary">
                {syllable.annotations.join(' ')}
              </div>
            )}
          </div>
        ))}
      </div>
      {line.annotations.length > 0 && (
        <p className="mt-2 font-serif text-sm italic text-ink-secondary">
          {line.annotations.join(' ')}
        </p>
      )}
    </div>
  )
}
