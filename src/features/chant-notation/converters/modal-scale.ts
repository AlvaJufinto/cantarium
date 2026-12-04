import type { Accidental } from '../types/notation.ts'

export const PITCH_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const

/** Natural semitones above C for each letter in PITCH_NAMES. */
export const NATURAL_SEMITONE = [0, 2, 4, 5, 7, 9, 11] as const

const ALTERATION: Record<Accidental, number> = {
  'double-flat': -2,
  flat: -1,
  natural: 0,
  sharp: 1,
  'double-sharp': 2,
}

const ALTERATION_NAME: Record<number, Accidental> = {
  [-2]: 'double-flat',
  [-1]: 'flat',
  0: 'natural',
  1: 'sharp',
  2: 'double-sharp',
}

const MODE_FINALIS: Record<number, number> = {
  1: 1,
  2: 1,
  3: 2,
  4: 2,
  5: 3,
  6: 3,
  7: 4,
  8: 4,
}

/**
 * Semitones above the finalis for each degree of the modal reference. These
 * are the scales from the numbered-notation convention, not modern tonal keys:
 * modes V/VI use B-flat, while the others are diatonic.
 */
const MODE_REFERENCE_INTERVALS: Record<number, readonly number[]> = {
  1: [0, 2, 3, 5, 7, 9, 10],
  2: [0, 2, 3, 5, 7, 9, 10],
  3: [0, 1, 3, 5, 7, 8, 10],
  4: [0, 1, 3, 5, 7, 8, 10],
  5: [0, 2, 4, 5, 7, 9, 11],
  6: [0, 2, 4, 5, 7, 9, 11],
  7: [0, 2, 4, 5, 7, 9, 10],
  8: [0, 2, 4, 5, 7, 9, 10],
}

export function parseMode(mode: string | null | undefined): number | null {
  if (!mode) return null
  const value = Number(mode)
  if (!Number.isInteger(value) || value < 1 || value > 8) return null
  return value
}

export function finalisLetterForMode(mode: number): number {
  return MODE_FINALIS[mode] ?? 0
}

/**
 * Default alteration of a degree in the mode's reference scale, measured
 * against the natural letter. A chant in mode V on F therefore expects B-flat
 * on degree 4. With no mode, the natural letters are the reference.
 */
export function modalReferenceAlteration(
  mode: number | null,
  finalisLetter: number,
  degree: number,
): number {
  const intervals = mode === null ? undefined : MODE_REFERENCE_INTERVALS[mode]
  if (!intervals || degree < 1 || degree > 7) return 0
  const naturalInterval =
    (NATURAL_SEMITONE[(finalisLetter + degree - 1) % 7] -
      NATURAL_SEMITONE[finalisLetter] +
      12) %
    12
  return intervals[degree - 1] - naturalInterval
}

/** Parse an explicit finalis letter (A-G), or null when absent/invalid. */
export function parseFinalisLetter(
  value: string | null | undefined,
): number | null {
  if (!value) return null
  const index = PITCH_NAMES.indexOf(
    value.trim().toUpperCase() as (typeof PITCH_NAMES)[number],
  )
  return index >= 0 ? index : null
}

export function transpositionSemitonesForFinalis(finalisLetter: number) {
  return -NATURAL_SEMITONE[finalisLetter]
}

export function letterOfPitchPosition(pitchPosition: number): number {
  return ((pitchPosition % 7) + 7) % 7
}

export function octaveOfPitchPosition(pitchPosition: number): number {
  return Math.floor(pitchPosition / 7)
}

/**
 * Absolute semitones for a diatonic position plus an alteration. `Cb` and `B#`
 * cross the octave boundary, so this must be used instead of a semitone class.
 */
export function absoluteSemitone(pitchPosition: number, alteration = 0) {
  return (
    NATURAL_SEMITONE[letterOfPitchPosition(pitchPosition)] +
    12 * octaveOfPitchPosition(pitchPosition) +
    alteration
  )
}

export function alterationOf(accidental: Accidental | undefined): number {
  return accidental ? ALTERATION[accidental] : 0
}

/** Display accidental for an alteration; natural is represented by no symbol. */
export function accidentalFromAlteration(
  alteration: number,
): Accidental | undefined {
  if (alteration === 0) return undefined
  const accidental = ALTERATION_NAME[alteration]
  if (!accidental) {
    throw new Error(`Unsupported accidental alteration: ${alteration}`)
  }
  return accidental
}

export function pitchPositionToDegree(
  pitchPosition: number,
  referencePitchPosition: number,
) {
  const offset = pitchPosition - referencePitchPosition
  return {
    degree: ((offset % 7) + 7) % 7 + 1,
    octave: Math.floor(offset / 7),
  }
}

/**
 * Pick the octave band that needs the fewest octave dots. The finalis letter is
 * fixed by the mode; only its octave is unknown, so the most populated band is
 * the least cluttered reference. Ties prefer the band of the final note and
 * then the lower absolute octave.
 */
export function chooseReferencePitchPosition(
  finalisLetter: number,
  pitchPositions: number[],
  finalPitchPosition?: number,
) {
  if (pitchPositions.length === 0) return finalisLetter

  const counts = new Map<number, number>()
  for (const pitchPosition of pitchPositions) {
    const band = Math.floor((pitchPosition - finalisLetter) / 7)
    counts.set(band, (counts.get(band) ?? 0) + 1)
  }

  const finalBand =
    finalPitchPosition === undefined
      ? 0
      : Math.floor((finalPitchPosition - finalisLetter) / 7)

  let bestBand = 0
  let bestCount = -1
  let bestDistance = Number.POSITIVE_INFINITY

  for (const [band, count] of counts) {
    const distance = Math.abs(band - finalBand) * 100 + Math.abs(band)
    if (count > bestCount || (count === bestCount && distance < bestDistance)) {
      bestBand = band
      bestCount = count
      bestDistance = distance
    }
  }

  return finalisLetter + bestBand * 7
}
