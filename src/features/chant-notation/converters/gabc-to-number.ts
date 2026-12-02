import type {
  Boundary,
  NumberedNeume,
  NumberedNote,
  NumberedScore,
  NumberedScoreLine,
  NumberedSyllable,
} from '../types/notation.ts'
import type {
  ParsedElement,
  ParsedLyric,
  ParsedNote,
} from '../parsers/gabc-parser.ts'
import { parseGabc } from '../parsers/gabc-parser.ts'
import {
  absoluteSemitone,
  accidentalFromAlteration,
  alterationOf,
  chooseReferencePitchPosition,
  finalisLetterForMode,
  parseFinalisLetter,
  parseMode,
  PITCH_NAMES,
  pitchPositionToDegree,
  transpositionSemitonesForFinalis,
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

const stripDiacritics = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const compactLatin = (value: string) =>
  stripDiacritics(value).toLowerCase().replace(/[^a-z]/g, '')

/**
 * Some sources encode only the Gloria Patri incipit and an EUOUAE termination.
 * The sung text is still the full doxology, so keep the source neumes but
 * expand their lyrics from this canonical text.
 */
const GLORIA_PATRI_SYLLABLES: ReadonlyArray<{
  text: string
  hyphen: boolean
}> = [
  { text: 'Gló', hyphen: true },
  { text: 'ri', hyphen: true },
  { text: 'a', hyphen: false },
  { text: 'Pa', hyphen: true },
  { text: 'tri,', hyphen: false },
  { text: 'et', hyphen: false },
  { text: 'Fí', hyphen: true },
  { text: 'li', hyphen: true },
  { text: 'o,', hyphen: false },
  { text: 'et', hyphen: false },
  { text: 'Spi', hyphen: true },
  { text: 'rí', hyphen: true },
  { text: 'tu', hyphen: true },
  { text: 'i', hyphen: false },
  { text: 'Sanc', hyphen: true },
  { text: 'to.', hyphen: false },
  { text: 'Si', hyphen: true },
  { text: 'cut', hyphen: false },
  { text: 'e', hyphen: true },
  { text: 'rat', hyphen: false },
  { text: 'in', hyphen: false },
  { text: 'prin', hyphen: true },
  { text: 'cí', hyphen: true },
  { text: 'pi', hyphen: true },
  { text: 'o,', hyphen: false },
  { text: 'et', hyphen: false },
  { text: 'nunc,', hyphen: false },
  { text: 'et', hyphen: false },
  { text: 'sem', hyphen: true },
  { text: 'per,', hyphen: false },
  { text: 'et', hyphen: false },
  { text: 'in', hyphen: false },
  { text: 'sǽ', hyphen: true },
  { text: 'cu', hyphen: true },
  { text: 'la', hyphen: false },
  { text: 'sæ', hyphen: true },
  { text: 'cu', hyphen: true },
  { text: 'ló', hyphen: true },
  { text: 'rum.', hyphen: false },
  { text: 'A', hyphen: true },
  { text: 'men.', hyphen: false },
]

const EUOUAE_VOWELS = ['e', 'u', 'o', 'u', 'a', 'e']

function findGloriaStart(elements: ParsedElement[]) {
  let start: number | null = null
  let text = ''

  for (let index = 0; index < elements.length; index += 1) {
    const element = elements[index]
    if (element.kind === 'divider') {
      start = null
      text = ''
      continue
    }
    if (element.kind !== 'neume' && element.kind !== 'text') continue
    const lyric = element.lyric
    if (!lyric || lyric.lyricType === 4) continue

    if (start === null) start = index
    text += compactLatin(lyricText(lyric))
    if (/^(gloriapatri|gloriaaopai|gp)/.test(text)) return start
    if (text.length > 16) {
      start = null
      text = ''
    }
  }

  return null
}

/**
 * EUOUAE is a termination mnemonic. It can arrive as one rubric or as the
 * separated vowels E-u-o-u-a-e; either way it must not become ordinary lyrics.
 */
function findEuouaeElements(elements: ParsedElement[]) {
  const lyricIndexes: number[] = []
  for (let index = 0; index < elements.length; index += 1) {
    const element = elements[index]
    if (element.kind !== 'neume' && element.kind !== 'text') continue
    const lyric = element.lyric
    if (!lyric || lyric.lyricType === 4) continue
    lyricIndexes.push(index)
  }

  const indexes = new Set<number>()
  for (const index of lyricIndexes) {
    const element = elements[index]
    if (element.kind !== 'neume' && element.kind !== 'text') continue
    if (compactLatin(lyricText(element.lyric)) === 'euouae') indexes.add(index)
  }

  for (let offset = 0; offset + EUOUAE_VOWELS.length <= lyricIndexes.length; offset += 1) {
    const matches = EUOUAE_VOWELS.every((vowel, step) => {
      const element = elements[lyricIndexes[offset + step]]
      if (element.kind !== 'neume' && element.kind !== 'text') return false
      return compactLatin(lyricText(element.lyric)) === vowel
    })
    if (!matches) continue
    for (let step = 0; step < EUOUAE_VOWELS.length; step += 1) {
      indexes.add(lyricIndexes[offset + step])
    }
    offset += EUOUAE_VOWELS.length - 1
  }

  return indexes
}

interface BoundaryInfo {
  boundary: Boundary
  annotations: string[]
}

function mergeAnnotations(...groups: string[][]) {
  return Array.from(new Set(groups.flat()))
}

interface NormalizedFinalisResolution {
  status: 'normalized'
  mode: number | null
  finalisLetter: number
  finalisSource: 'mode' | 'explicit'
  originalFinalis: string
  transpositionSemitones: number
}

interface NonNormalizedFinalisResolution {
  status: 'unresolved' | 'conflict'
  mode: number | null
  message: string
}

type FinalisResolution =
  | NormalizedFinalisResolution
  | NonNormalizedFinalisResolution

/**
 * Resolve the source finalis. Mode metadata wins; an explicit finalis is only
 * used when the mode is missing, and disagreement is reported, never guessed.
 */
function resolveFinalis(
  mode: string | null | undefined,
  explicitFinalis: string | null | undefined,
): FinalisResolution {
  const parsedMode = parseMode(mode)
  const explicitProvided = Boolean(explicitFinalis?.trim())
  const explicitLetter = parseFinalisLetter(explicitFinalis)

  if (parsedMode !== null) {
    const modeFinalis = finalisLetterForMode(parsedMode)
    const modeFinalisName = PITCH_NAMES[modeFinalis]
    if (explicitProvided && explicitLetter === null) {
      return {
        status: 'conflict',
        mode: parsedMode,
        message: `Mode ${parsedMode} has finalis ${modeFinalisName}, but "${explicitFinalis}" is not a valid finalis.`,
      }
    }
    if (explicitLetter !== null && explicitLetter !== modeFinalis) {
      return {
        status: 'conflict',
        mode: parsedMode,
        message: `Mode ${parsedMode} has finalis ${modeFinalisName}, but the explicit finalis is ${PITCH_NAMES[explicitLetter]}.`,
      }
    }
    return {
      status: 'normalized',
      mode: parsedMode,
      finalisLetter: modeFinalis,
      finalisSource: 'mode',
      originalFinalis: modeFinalisName,
      transpositionSemitones: transpositionSemitonesForFinalis(modeFinalis),
    }
  }

  if (explicitLetter !== null) {
    return {
      status: 'normalized',
      mode: null,
      finalisLetter: explicitLetter,
      finalisSource: 'explicit',
      originalFinalis: PITCH_NAMES[explicitLetter],
      transpositionSemitones: transpositionSemitonesForFinalis(explicitLetter),
    }
  }

  return {
    status: 'unresolved',
    mode: null,
    message: explicitProvided
      ? `"${explicitFinalis}" is not a valid finalis and no mode metadata is available. Showing untransposed numbers with C = 1.`
      : mode
        ? `Mode "${mode}" is not a valid Gregorian mode (1-8). Showing untransposed numbers with C = 1.`
        : 'No mode or finalis metadata is available. Showing untransposed numbers with C = 1.',
  }
}

export function convertGabcToNumberedScore(
  gabc: string,
  mode: string | null | undefined,
  explicitFinalis?: string | null,
): NumberedScore {
  const elements = parseGabc(gabc)
  const clefs = elements.flatMap((element) =>
    element.kind === 'clef' ? [element.clef] : [],
  )
  const pitchPositions = elements.flatMap((element) =>
    element.kind === 'neume'
      ? element.notes.map((note) => note.pitchPosition)
      : [],
  )

  const euouaeElements = findEuouaeElements(elements)
  const gloriaStartIndex = findGloriaStart(elements)
  const hasSicut = elements.some((element) => {
    if (element.kind !== 'neume' && element.kind !== 'text') return false
    const lyric = element.lyric
    if (!lyric || lyric.lyricType === 4) return false
    return compactLatin(lyricText(lyric)).startsWith('sicut')
  })
  // A Gloria incipit without its Sicut is only an abbreviation when the source
  // marks it as one (ellipsis, etc., G.P.) or supplies an EUOUAE termination.
  const markedAbbreviation = /\.\.\.|…|\betc\b|\bg\.?\s*p\.?\b/i.test(
    stripDiacritics(gabc),
  )
  const expandGloria =
    gloriaStartIndex !== null &&
    !hasSicut &&
    (euouaeElements.size > 0 || markedAbbreviation)

  const resolution = resolveFinalis(mode, explicitFinalis)
  const normalized = resolution.status === 'normalized'
  let finalisLetter = 0
  let transpositionSemitones = 0
  if (resolution.status === 'normalized') {
    finalisLetter = resolution.finalisLetter
    transpositionSemitones = resolution.transpositionSemitones
  }

  const finalPitchPosition = pitchPositions[pitchPositions.length - 1]
  // The anchor is the least-dots band of the finalis letter. Transposing it by
  // the same diatonic distance keeps every degree and octave dot unchanged.
  const referencePitchPosition =
    chooseReferencePitchPosition(
      finalisLetter,
      pitchPositions,
      normalized ? finalPitchPosition : undefined,
    ) - finalisLetter

  const toNote = (note: ParsedNote): NumberedNote => {
    const normalizedPitchPosition = note.pitchPosition - finalisLetter
    const { degree, octave } = pitchPositionToDegree(
      normalizedPitchPosition,
      referencePitchPosition,
    )
    // `pitchStep` loses Cb/B# octave crossings, so rebuild the source semitone
    // from the diatonic position and the source accidental instead.
    const normalizedAlteration =
      absoluteSemitone(note.pitchPosition, alterationOf(note.accidental)) +
      transpositionSemitones -
      absoluteSemitone(normalizedPitchPosition)
    const accidental = accidentalFromAlteration(normalizedAlteration)
    return {
      degree,
      octave,
      ...(accidental ? { accidental } : {}),
      ...(note.accidental ? { sourceAccidental: note.accidental } : {}),
      pitchPosition: note.pitchPosition,
      normalizedPitchPosition,
      pitchStep: note.pitchStep,
      sourceGabc: note.sourceGabc,
    }
  }

  const syllables: NumberedSyllable[] = []
  const boundaries = new Map<number, BoundaryInfo>()
  let current: NumberedSyllable | null = null
  let pendingAnnotations: string[] = []
  let gloriaCursor: number | null = null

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

  const finishGloria = () => {
    if (gloriaCursor === null) return
    if (gloriaCursor < GLORIA_PATRI_SYLLABLES.length) {
      flush()
      // The remaining doxology has no neumes in the source; keep the text
      // without inventing notes.
      for (let index = gloriaCursor; index < GLORIA_PATRI_SYLLABLES.length; index += 1) {
        const syllable = GLORIA_PATRI_SYLLABLES[index]
        syllables.push({
          text: syllable.text,
          hyphen: syllable.hyphen,
          neumes: [],
          annotations: [],
          sourceGabc: '',
        })
      }
    }
    gloriaCursor = null
  }

  const handleNeume = (
    element: Extract<ParsedElement, { kind: 'neume' }>,
    index: number,
  ) => {
    const neume: NumberedNeume = {
      notes: element.notes.map(toNote),
      sourceGabc: element.sourceGabc,
    }
    const lyric = element.lyric
    const lyricType = lyric?.lyricType ?? 0
    const annotations = annotationList(element.alText)

    if (lyric && lyricType !== 4) {
      flush()
      let text = lyricText(lyric)
      let hyphen = lyricType === 1 || lyricType === 2

      if (gloriaCursor !== null) {
        const syllable = GLORIA_PATRI_SYLLABLES[gloriaCursor]
        if (syllable) {
          text = syllable.text
          hyphen = syllable.hyphen
          gloriaCursor += 1
        } else {
          gloriaCursor = null
        }
      } else if (euouaeElements.has(index)) {
        // Keep the termination neumes, but not the EUOUAE mnemonic as lyrics.
        text = ''
        hyphen = false
      }

      current = {
        text,
        hyphen,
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

  const handleText = (
    element: Extract<ParsedElement, { kind: 'text' }>,
    index: number,
  ) => {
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
    let text = lyricText(lyric)

    if (lyricType === 4) {
      const directive = directiveText(lyric)
      if (isAnnotation(directive)) pendingAnnotations.push(directive)
      pendingAnnotations.push(...annotations)
      return
    }

    let hyphen = lyricType === 1 || lyricType === 2
    if (gloriaCursor !== null) {
      const syllable = GLORIA_PATRI_SYLLABLES[gloriaCursor]
      if (syllable) {
        text = syllable.text
        hyphen = syllable.hyphen
        gloriaCursor += 1
      } else {
        gloriaCursor = null
      }
    } else if (euouaeElements.has(index)) {
      text = ''
      hyphen = false
    }

    flush()
    if (text) {
      syllables.push({
        text,
        hyphen,
        neumes: [],
        annotations: mergeAnnotations(pendingAnnotations, annotations),
        sourceGabc: element.sourceGabc,
      })
      pendingAnnotations = []
    } else {
      pendingAnnotations.push(...annotations)
    }
  }

  for (let index = 0; index < elements.length; index += 1) {
    const element = elements[index]
    if (index === gloriaStartIndex && expandGloria) gloriaCursor = 0

    switch (element.kind) {
      case 'neume':
        handleNeume(element, index)
        break
      case 'text':
        handleText(element, index)
        break
      case 'divider': {
        finishGloria()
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

  finishGloria()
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

  if (resolution.status === 'normalized') {
    return {
      status: 'normalized',
      mode: resolution.mode,
      originalFinalis: resolution.originalFinalis,
      finalisSource: resolution.finalisSource,
      normalizedFinalis: 'C',
      transpositionSemitones: resolution.transpositionSemitones,
      referencePitchPosition,
      clefs,
      noteCount: pitchPositions.length,
      lines,
    }
  }

  return {
    status: resolution.status,
    message: resolution.message,
    mode: resolution.mode,
    originalFinalis: null,
    finalisSource: 'unknown',
    normalizedFinalis: null,
    transpositionSemitones: null,
    referencePitchPosition,
    clefs,
    noteCount: pitchPositions.length,
    lines,
  }
}
