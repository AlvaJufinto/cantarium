export const PITCH_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const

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

export function parseMode(mode: string | null | undefined): number | null {
  if (!mode) return null
  const value = Number(mode)
  if (!Number.isInteger(value) || value < 1 || value > 8) return null
  return value
}

export function finalisLetterForMode(mode: number): number {
  return MODE_FINALIS[mode] ?? 0
}

export function letterOfPitchPosition(pitchPosition: number): number {
  return ((pitchPosition % 7) + 7) % 7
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
