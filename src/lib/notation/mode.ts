const ROMAN: Record<string, string> = {
  '1': 'I',
  '2': 'II',
  '3': 'III',
  '4': 'IV',
  '5': 'V',
  '6': 'VI',
  '7': 'VII',
  '8': 'VIII',
}

const MODE_NAMES: Record<string, string> = {
  '1': 'Dorian',
  '2': 'Hypodorian',
  '3': 'Phrygian',
  '4': 'Hypophrygian',
  '5': 'Lydian',
  '6': 'Hypolydian',
  '7': 'Mixolydian',
  '8': 'Hypomixolydian',
}

export function formatMode(mode: string | null | undefined) {
  if (!mode) return ''
  return ROMAN[mode] ?? mode
}

/** Traditional name for a Gregorian mode number, or empty when unknown. */
export function formatModeName(mode: string | null | undefined) {
  if (!mode) return ''
  return MODE_NAMES[mode] ?? ''
}
