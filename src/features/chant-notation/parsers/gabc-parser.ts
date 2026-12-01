import { ChantContext, Gabc, Pitch } from '@vagdur/exsurge'
import type { ClefInfo } from '../types/notation.ts'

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
  | { kind: 'clef'; clef: ClefInfo }

interface ExAccidental {
  staffPosition: number
  accidentalType: number
}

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

interface ExClef {
  staffPosition: number
  octave: number
  defaultAccidental?: ExAccidental | null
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
  octave?: number
  defaultAccidental?: ExAccidental | null
  sourceGabc?: string
}

const normalizeStep = (step: number) => ((step % 12) + 12) % 12

function toClef(clef: ExClef) {
  const sourceGabc = clef.sourceGabc ?? ''
  const match = /^([cf])/i.exec(sourceGabc.trim())
  const positionMatch = /([1-5](?!.*[1-5]))/.exec(sourceGabc)
  const defaultAccidental = clef.defaultAccidental
    ? {
        staffPosition: Math.round(clef.defaultAccidental.staffPosition),
        type: clef.defaultAccidental.accidentalType,
      }
    : null
  const info: ClefInfo = {
    type: match ? (match[1].toLowerCase() === 'c' ? 'C' : 'F') : 'other',
    position: positionMatch
      ? Number(positionMatch[1])
      : (clef.staffPosition + 1) / 2,
    staffPosition: clef.staffPosition,
    octave: clef.octave,
    flat: defaultAccidental?.type === -1,
    sourceGabc,
  }
  return { info, defaultAccidental }
}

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
    startingClef?: ExClef
  }

  const elements: ParsedElement[] = []
  const startingClef = score.startingClef
  const initialClef = startingClef ? toClef(startingClef) : null
  let clefDefaultAccidental = initialClef?.defaultAccidental ?? null
  if (initialClef && initialClef.info.sourceGabc) {
    elements.push({ kind: 'clef', clef: initialClef.info })
  }
  // A flat clef (cb3/cb4) alters its staff position for the whole chant, and
  // Exsurge restores that default when accidentals reset at a new word or bar.
  let activeAccidental: { staffPosition: number; type: number } | null =
    clefDefaultAccidental
  let previousWasAccidental = false

  const resetAccidental = () => {
    activeAccidental = clefDefaultAccidental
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
      const clef = toClef({
        staffPosition: notation.staffPosition ?? 0,
        octave: notation.octave ?? 2,
        defaultAccidental: notation.defaultAccidental,
        sourceGabc: notation.sourceGabc,
      })
      clefDefaultAccidental = clef.defaultAccidental
      resetAccidental()
      previousWasAccidental = false
      elements.push({ kind: 'clef', clef: clef.info })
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
