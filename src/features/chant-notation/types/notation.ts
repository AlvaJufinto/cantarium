export type Accidental = 'flat' | 'natural' | 'sharp'

export interface NumberedNote {
  /** Modal scale degree, 1 = finalis. */
  degree: number
  /** Register relative to the reference octave: positive is above, negative below. */
  octave: number
  accidental?: Accidental
  /** Absolute diatonic pitch position: letter + 7 * octave. */
  pitchPosition: number
  /** Original semitone class after accidentals, kept for traceability. */
  pitchStep: number
  sourceGabc: string
}

export interface NumberedNeume {
  notes: NumberedNote[]
  sourceGabc: string
}

export interface NumberedSyllable {
  text: string
  /** True when another syllable of the same word follows. */
  hyphen: boolean
  neumes: NumberedNeume[]
  annotations: string[]
  sourceGabc: string
}

export type Boundary = 'none' | 'short' | 'major'

export interface NumberedScoreLine {
  syllables: NumberedSyllable[]
  boundary: Boundary
  annotations: string[]
}

export interface NumberedScore {
  mode: number | null
  finalis: string
  finalisSource: 'mode' | 'inferred'
  referencePitchPosition: number
  noteCount: number
  lines: NumberedScoreLine[]
}
