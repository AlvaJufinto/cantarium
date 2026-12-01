import { useMemo } from 'react'
import type { NumberedScore as NumberedScoreData } from '../types/notation.ts'
import { convertGabcToNumberedScore } from '../converters/gabc-to-number.ts'
import NotationDocument from '../document/NotationDocument.tsx'

type NotationState =
  | { status: 'empty' }
  | { status: 'error' }
  | { status: 'ready'; score: NumberedScoreData }

export default function NumberedNotation({
  gabc,
  mode,
  title,
}: {
  gabc: string
  mode?: string | null
  title?: string
}) {
  const state = useMemo<NotationState>(() => {
    if (!gabc.trim()) return { status: 'empty' }
    try {
      const score = convertGabcToNumberedScore(gabc, mode)
      return score.noteCount > 0
        ? { status: 'ready', score }
        : { status: 'empty' }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Numbered notation could not be generated.', error)
      }
      return { status: 'error' }
    }
  }, [gabc, mode])

  if (state.status === 'empty') {
    return (
      <p className="border border-line bg-offwhite px-4 py-6 text-sm italic text-ink-muted">
        Numbered notation is unavailable for this chant.
      </p>
    )
  }

  if (state.status === 'error') {
    return (
      <div className="border border-line bg-offwhite px-4 py-6 text-sm text-ink-secondary">
        <p className="font-serif text-base text-charcoal">
          The numbered notation could not be generated.
        </p>
        <p className="mt-2 text-xs text-ink-muted">
          The chant record is intact; only the notation display failed.
        </p>
      </div>
    )
  }

  return (
    <NotationDocument
      score={state.score}
      title={title?.trim() || 'Not angka'}
    />
  )
}
