import type {
  Boundary,
  NumberedNeume,
  NumberedNote,
  NumberedScore,
  NumberedScoreLine,
  NumberedSyllable,
} from '../types/notation.ts'
import type { ParsedElement, ParsedLyric } from '../parsers/gabc-parser.ts'
import { parseGabc } from '../parsers/gabc-parser.ts'
import {
  chooseReferencePitchPosition,
  finalisLetterForMode,
  letterOfPitchPosition,
  parseMode,
  PITCH_NAMES,
  pitchPositionToDegree,
} from './modal-scale.ts'

const HTML_ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
}

/**
 * GABC rubrics carry markup such as `<i>Ps.</i>` and versicle signs spelled as
 * `<sp>V/</sp>`. Convert them to plain text so React can render them safely.
 */
export function normalizeRubric(value: string | undefined | null): string {
  if (!value) return ''
  let text = value
    .replace(/<sp>\s*V\s*\/\s*<\/sp>/gi, '℣')
    .replace(/<sp>\s*R\s*\/\s*<\/sp>/gi, '℟')
    .replace(/<[^>]*>/g, '')
  for (const [entity, replacement] of Object.entries(HTML_ENTITIES)) {
    text = text.split(entity).join(replacement)
  }
  return text.replace(/~/g, ' ').replace(/\s+/g, ' ').trim()
}

const isAnnotation = (text: string) => text.length > 0 && text !== '*'

const lyricText = (lyric: ParsedLyric | null) =>
  normalizeRubric(lyric?.text) || normalizeRubric(lyric?.originalText)

const directiveText = (lyric: ParsedLyric | null) =>
  normalizeRubric(lyric?.originalText) || normalizeRubric(lyric?.text)

const annotationList = (values: string[]) =>
  values.map(normalizeRubric).filter(isAnnotation)

interface BoundaryInfo {
  boundary: Boundary
  annotations: string[]
}

function mergeAnnotations(...groups: string[][]) {
  return Array.from(new Set(groups.flat()))
}

export function convertGabcToNumberedScore(
  gabc: string,
  mode: string | null | undefined,
): NumberedScore {
  const elements = parseGabc(gabc)
  const pitchPositions = elements.flatMap((element) =>
    element.kind === 'neume'
      ? element.notes.map((note) => note.pitchPosition)
      : [],
  )

  const parsedMode = parseMode(mode)
  const finalPitchPosition = pitchPositions[pitchPositions.length - 1]
  const finalisLetter =
    parsedMode === null
      ? finalPitchPosition === undefined
        ? 0
        : letterOfPitchPosition(finalPitchPosition)
      : finalisLetterForMode(parsedMode)
  const referencePitchPosition = chooseReferencePitchPosition(
    finalisLetter,
    pitchPositions,
    finalPitchPosition,
  )

  const toNote = (note: {
    pitchPosition: number
    pitchStep: number
    accidental?: NumberedNote['accidental']
    sourceGabc: string
  }): NumberedNote => {
    const { degree, octave } = pitchPositionToDegree(
      note.pitchPosition,
      referencePitchPosition,
    )
    return {
      degree,
      octave,
      ...(note.accidental ? { accidental: note.accidental } : {}),
      pitchPosition: note.pitchPosition,
      pitchStep: note.pitchStep,
      sourceGabc: note.sourceGabc,
    }
  }

  const syllables: NumberedSyllable[] = []
  const boundaries = new Map<number, BoundaryInfo>()
  let current: NumberedSyllable | null = null
  let pendingAnnotations: string[] = []

  const flush = () => {
    if (!current) return
    syllables.push(current)
    current = null
  }

  const ensureCurrent = (sourceGabc: string) => {
    if (!current) {
      current = {
        text: '',
        hyphen: false,
        neumes: [],
        annotations: [],
        sourceGabc,
      }
    }
    return current
  }

  const addBoundary = (boundary: Boundary, annotations: string[]) => {
    // A bar may fall inside a melisma, before the next lyric arrives. Keep the
    // open syllable so those notes stay aligned with their text; the boundary
    // is indexed after that syllable.
    const index = syllables.length + (current ? 1 : 0)
    const existing = boundaries.get(index)
    if (!existing) {
      boundaries.set(index, {
        boundary,
        annotations: mergeAnnotations(annotations),
      })
      return
    }
    existing.boundary = existing.boundary === 'major' ? 'major' : boundary
    existing.annotations = mergeAnnotations(existing.annotations, annotations)
  }

  const handleNeume = (element: Extract<ParsedElement, { kind: 'neume' }>) => {
    const neume: NumberedNeume = {
      notes: element.notes.map(toNote),
      sourceGabc: element.sourceGabc,
    }
    const lyric = element.lyric
    const lyricType = lyric?.lyricType ?? 0
    const annotations = annotationList(element.alText)

    if (lyric && lyricType !== 4) {
      flush()
      current = {
        text: lyricText(lyric),
        hyphen: lyricType === 1 || lyricType === 2,
        neumes: [neume],
        annotations: mergeAnnotations(pendingAnnotations, annotations),
        sourceGabc: element.sourceGabc,
      }
      pendingAnnotations = []
      return
    }

    if (lyric) {
      const directive = directiveText(lyric)
      const target = ensureCurrent(element.sourceGabc)
      if (isAnnotation(directive)) {
        target.annotations = mergeAnnotations(target.annotations, [directive])
      }
      target.neumes.push(neume)
      target.annotations = mergeAnnotations(target.annotations, annotations)
      return
    }

    const target = ensureCurrent(element.sourceGabc)
    target.neumes.push(neume)
    target.annotations = mergeAnnotations(target.annotations, annotations)
  }

  const handleText = (element: Extract<ParsedElement, { kind: 'text' }>) => {
    const lyric = element.lyric
    const annotations = annotationList(element.alText)
    if (!lyric) {
      if (annotations.length > 0) {
        const target = ensureCurrent(element.sourceGabc)
        target.annotations = mergeAnnotations(target.annotations, annotations)
      }
      return
    }

    const lyricType = lyric.lyricType
    const text = lyricText(lyric)

    if (lyricType === 4) {
      const directive = directiveText(lyric)
      if (isAnnotation(directive)) pendingAnnotations.push(directive)
      pendingAnnotations.push(...annotations)
      return
    }

    flush()
    if (text) {
      syllables.push({
        text,
        hyphen: lyricType === 1 || lyricType === 2,
        neumes: [],
        annotations: mergeAnnotations(pendingAnnotations, annotations),
        sourceGabc: element.sourceGabc,
      })
      pendingAnnotations = []
    } else {
      pendingAnnotations.push(...annotations)
    }
  }

  for (const element of elements) {
    switch (element.kind) {
      case 'neume':
        handleNeume(element)
        break
      case 'text':
        handleText(element)
        break
      case 'divider': {
        const lyric = element.lyric
        const directive = lyric ? directiveText(lyric) : ''
        const annotations = annotationList(element.alText)
        if (isAnnotation(directive)) annotations.unshift(directive)
        addBoundary(element.major ? 'major' : 'short', annotations)
        break
      }
      case 'clef':
        break
    }
  }

  flush()

  const leading = boundaries.get(0)
  const lineBoundaries = [...boundaries.entries()]
    .filter(([index]) => index > 0 && index <= syllables.length)
    .sort(([a], [b]) => a - b)

  const lines: NumberedScoreLine[] = []
  let start = 0
  for (const [end, info] of lineBoundaries) {
    if (end <= start) continue
    lines.push({
      syllables: syllables.slice(start, end),
      boundary: info.boundary,
      annotations: info.annotations,
    })
    start = end
  }
  if (start < syllables.length) {
    lines.push({
      syllables: syllables.slice(start),
      boundary: 'none',
      annotations: leading?.annotations ?? [],
    })
  } else if (lines.length > 0 && leading?.annotations.length) {
    lines[0] = {
      ...lines[0],
      annotations: mergeAnnotations(leading.annotations, lines[0].annotations),
    }
  }

  return {
    mode: parsedMode,
    finalis:
      PITCH_NAMES[finalisLetter] ?? PITCH_NAMES[0],
    finalisSource: parsedMode === null ? 'inferred' : 'mode',
    referencePitchPosition,
    noteCount: pitchPositions.length,
    lines,
  }
}
