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

export function formatMode(mode: string | null | undefined) {
  if (!mode) return ''
  return ROMAN[mode] ?? mode
}
