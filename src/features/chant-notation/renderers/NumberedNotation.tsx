import { useMemo } from 'react'
import type { NumberedScore as NumberedScoreData } from '../types/notation.ts'
import { convertGabcToNumberedScore } from '../converters/gabc-to-number.ts'
import NotationDocument from '../document/NotationDocument.tsx'
import { useI18n } from '../../../i18n/useI18n'

type NotationState =
  | { status: 'empty' }
  | { status: 'error' }
  | { status: 'ready'; score: NumberedScoreData }

export default function NumberedNotation({
  gabc,
  mode,
  title,
  transcriber,
  version,
}: {
  gabc: string
  mode?: string | null
  title?: string
  transcriber: string | null
  version: string | null
}) {
  const { t } = useI18n()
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
        {t('notation.numberedUnavailable')}
      </p>
    )
  }

  if (state.status === 'error') {
    return (
      <div className="border border-line bg-offwhite px-4 py-6 text-sm text-ink-secondary">
        <p className="font-serif text-base text-charcoal">
          {t('notation.numberedError')}
        </p>
        <p className="mt-2 text-xs text-ink-muted">{t('notation.intact')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {state.score.status !== 'normalized' && (
        <div
          role="status"
          className={`border px-4 py-3 text-sm ${
            state.score.status === 'conflict'
              ? 'border-burgundy/40 bg-[#fbeaea] text-burgundy'
              : 'border-line bg-[#fbf6e8] text-ink-secondary'
          }`}
        >
          <p className="font-serif text-base text-charcoal">
            {state.score.status === 'conflict'
              ? t('notation.modalConflict')
              : t('notation.modalUnknown')}
          </p>
          <p className="mt-1 text-xs">
            {state.score.status === 'conflict'
              ? t('notation.messageConflict')
              : t('notation.messageUnresolved')}
          </p>
        </div>
      )}
      <NotationDocument
        score={state.score}
        title={title?.trim() || t('notation.defaultTitle')}
        transcriber={transcriber}
        version={version}
      />
    </div>
  )
}
