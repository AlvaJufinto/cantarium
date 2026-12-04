export type Accidental =
  | 'double-flat'
  | 'flat'
  | 'natural'
  | 'sharp'
  | 'double-sharp'

export interface NumberedNote {
  /** Diatonic degree relative to the normalized finalis: C = 1. */
  degree: number
  /** Register relative to the normalized C reference: positive is above, negative below. */
  octave: number
  /**
   * Accidental to display relative to the selected mode's reference scale.
   * Undefined means the pitch belongs to that scale, so no accidental is shown.
   */
  accidental?: Accidental
  /** Accidental encoded in the source GABC, kept for traceability. */
  sourceAccidental?: Accidental
  /** Original absolute diatonic pitch position: letter + 7 * octave. */
  pitchPosition: number
  /** Diatonic pitch position after transposition: pitchPosition - finalis letter. */
  normalizedPitchPosition: number
  /** Original semitone class 0-11, including the source accidental. */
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

/** Original clef metadata, kept separate from the resolved pitches. */
export interface ClefInfo {
  type: 'C' | 'F' | 'other'
  /** GABC staff line 1-5. */
  position: number
  /** Exsurge staff position; the clef names the pitch on this line. */
  staffPosition: number
  octave: number
  /** True when the clef carries a default flat (cb3/cb4). */
  flat: boolean
  sourceGabc: string
}

export interface NumberedScoreLine {
  syllables: NumberedSyllable[]
  boundary: Boundary
  annotations: string[]
}

/**
 * A source that notates only the Gloria Patri incipit and an EUOUAE
 * termination has no melody for the middle of the doxology. The text is
 * reported separately instead of being attached to the termination neumes.
 */
export interface DoxologyInfo {
  text: string
  reason: 'melody-not-encoded'
}

/**
 * `normalized` is the only state with a C finalis. `unresolved` means no
 * reliable mode/finalis was available; `conflict` means the mode and an
 * explicit finalis disagree. Both non-normalized states display untransposed
 * numbers against absolute C and never claim a normalized finalis.
 */
export type NormalizationStatus = 'normalized' | 'unresolved' | 'conflict'

export interface NumberedScore {
  status: NormalizationStatus
  /** Why the score is unresolved or conflicted. */
  message?: string
  mode: number | null
  originalFinalis: string | null
  finalisSource: 'mode' | 'explicit' | 'unknown'
  normalizedFinalis: 'C' | null
  transpositionSemitones: number | null
  /** Anchor for degree and octave: the normalized C reference position. */
  referencePitchPosition: number
  /** Clefs in source order, including the initial clef and any changes. */
  clefs: ClefInfo[]
  noteCount: number
  lines: NumberedScoreLine[]
  /** Present when the source abbreviates the Gloria Patri without its melody. */
  doxology?: DoxologyInfo
}
