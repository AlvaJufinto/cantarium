import { ChantContext, Gabc, Pitch } from '@vagdur/exsurge'

export interface ParsedNote {
  /** Visual staff position, including any fractional engraving nudge. */
  staffPosition: number
  /** Absolute diatonic pitch position after the clef: letter + 7 * octave. */
  pitchPosition: number
  pitchStep: number
  accidental?: 'flat' | 'natural' | 'sharp'
  sourceGabc: string
}

export interface ParsedLyric {
  text: string
  originalText: string
  /** 0 single, 1 beginning, 2 middle, 3 ending, 4 directive. */
  lyricType: number
}

export type ParsedElement =
  | {
      kind: 'neume'
      notes: ParsedNote[]
      lyric: ParsedLyric | null
      alText: string[]
      sourceGabc: string
    }
  | {
      kind: 'divider'
      major: boolean
      lyric: ParsedLyric | null
      alText: string[]
      sourceGabc: string
    }
  | {
      kind: 'text'
      lyric: ParsedLyric | null
      alText: string[]
      sourceGabc: string
    }
  | { kind: 'clef' }

/**
 * Exsurge does not declare its notation element classes in its public types, so
 * the parsed score is read through this structural view of the runtime objects.
 */
interface ExNote {
  staffPosition: number
  staffPositionOffset?: number
  pitch: { step: number; octave: number } | null
  sourceGabc?: string
}

interface ExLyric {
  text?: string
  originalText?: string
  lyricType?: number
}

interface ExTextSpan {
  text?: string
  originalText?: string
}

interface ExNotation {
  isNeume?: boolean
  isDivider?: boolean
  isAccidental?: boolean
  isClef?: boolean
  notes?: ExNote[]
  lyrics?: ExLyric[] | null
  alText?: ExTextSpan[] | null
  accidentalType?: number
  staffPosition?: number
  sourceGabc?: string
}

const normalizeStep = (step: number) => ((step % 12) + 12) % 12

function toLyric(lyric: ExLyric | undefined): ParsedLyric | null {
  if (!lyric) return null
  return {
    text: lyric.text ?? '',
    originalText: lyric.originalText ?? lyric.text ?? '',
    lyricType: typeof lyric.lyricType === 'number' ? lyric.lyricType : 0,
  }
}

function toAlText(spans: ExTextSpan[] | null | undefined): string[] {
  return (spans ?? [])
    .map((span) => span.text ?? span.originalText ?? '')
    .filter((text) => text.length > 0)
}

export function parseGabc(gabc: string): ParsedElement[] {
  const ctxt = new ChantContext()
  const score = Gabc.createScoreFromSource(ctxt, gabc, false) as unknown as {
    notations?: ExNotation[]
  }

  const elements: ParsedElement[] = []
  let activeAccidental: { staffPosition: number; type: number } | null = null
  let previousWasAccidental = false

  const resetAccidental = () => {
    activeAccidental = null
  }

  for (const notation of score.notations ?? []) {
    if (notation.isAccidental) {
      activeAccidental = {
        staffPosition: notation.staffPosition ?? 0,
        type: notation.accidentalType ?? 0,
      }
      previousWasAccidental = true
      continue
    }

    if (notation.isClef) {
      resetAccidental()
      previousWasAccidental = false
      elements.push({ kind: 'clef' })
      continue
    }

    const lyric = toLyric(notation.lyrics?.[0])
    const lyricType = lyric?.lyricType ?? -1
    const sourceGabc = notation.sourceGabc ?? ''
    const alText = toAlText(notation.alText)

    // Exsurge clears accidentals at a new word (single or beginning syllable),
    // unless the accidental sign immediately precedes the syllable.
    const startsWord =
      !previousWasAccidental && (lyricType === 0 || lyricType === 1)
    if (startsWord) resetAccidental()

    if (notation.isDivider) {
      resetAccidental()
      previousWasAccidental = false
      elements.push({
        kind: 'divider',
        major: sourceGabc.trimStart().startsWith(':'),
        lyric,
        alText,
        sourceGabc,
      })
      continue
    }

    previousWasAccidental = false

    if (notation.isNeume) {
      const notes = (notation.notes ?? []).map((note) => {
        // The `0`/`9` GABC modifiers nudge the note for engraving. Pitch lives
        // on the integer staff position, so strip the fractional offset.
        const staffPosition = Math.round(
          note.staffPosition - (note.staffPositionOffset ?? 0),
        )
        const pitchStep = normalizeStep(note.pitch?.step ?? 0)
        const matchedAccidental =
          activeAccidental &&
          Math.round(activeAccidental.staffPosition) === staffPosition
            ? activeAccidental
            : null
        const accidentalType = matchedAccidental?.type ?? 0
        // The active accidental alters the semitone, not the diatonic letter, so
        // remove it before reading the letter. B sharp stays a B, not a C.
        const naturalStep = normalizeStep(pitchStep - accidentalType)
        const pitchPosition =
          Pitch.stepToStaffOffset(naturalStep) + 7 * (note.pitch?.octave ?? 0)

        let accidental: ParsedNote['accidental']
        if (accidentalType === -1) accidental = 'flat'
        else if (accidentalType === 1) accidental = 'sharp'
        else if (matchedAccidental) accidental = 'natural'

        return {
          staffPosition,
          pitchPosition,
          pitchStep,
          ...(accidental ? { accidental } : {}),
          sourceGabc: note.sourceGabc ?? sourceGabc,
        }
      })

      if (notes.length > 0) {
        elements.push({
          kind: 'neume',
          notes,
          lyric,
          alText,
          sourceGabc,
        })
      } else if (lyric || alText.length > 0) {
        elements.push({ kind: 'text', lyric, alText, sourceGabc })
      }
      continue
    }

    if (lyric || alText.length > 0) {
      elements.push({ kind: 'text', lyric, alText, sourceGabc })
    }
  }

  return elements
}
