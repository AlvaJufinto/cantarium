import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  convertGabcToNumberedScore,
  normalizeRubric,
} from '../src/features/chant-notation/converters/gabc-to-number.ts'
import {
  absoluteSemitone,
  alterationOf,
  finalisLetterForMode,
  letterOfPitchPosition,
  modalReferenceAlteration,
  parseFinalisLetter,
  parseMode,
  PITCH_NAMES,
  pitchPositionToDegree,
} from '../src/features/chant-notation/converters/modal-scale.ts'
import { parseGabc } from '../src/features/chant-notation/parsers/gabc-parser.ts'
import {
  analyzeLiturgicalText,
  resolveTermination,
} from '../src/features/chant-notation/liturgical/structure.ts'
import { paginate } from '../src/features/chant-notation/document/paginate.ts'
import { normalizeGabc } from '../src/lib/gabc/normalize.ts'
import type {
  NumberedNote,
  NumberedScore,
} from '../src/features/chant-notation/types/notation.ts'

interface ChantRecord {
  id: number
  incipit: string
  mode: string | null
  gabc: string
  gabc_verses?: string | null
  tex_verses?: string | null
}

const dataset = JSON.parse(
  readFileSync(new URL('../data/chants/gregobase.json', import.meta.url), 'utf8'),
) as { chants: ChantRecord[] }

const byId = new Map(dataset.chants.map((chant) => [chant.id, chant]))

function chant(id: number) {
  const found = byId.get(id)
  assert.ok(found, `chant ${id} should exist in the dataset`)
  return found
}

function flattenNotes(score: NumberedScore) {
  return score.lines.flatMap((line) =>
    line.syllables.flatMap((syllable) =>
      syllable.neumes.flatMap((neume) => neume.notes),
    ),
  )
}

function rawNotes(gabc: string) {
  return parseGabc(gabc).flatMap((element) =>
    element.kind === 'neume' ? element.notes : [],
  )
}

function finalisLetterOf(score: NumberedScore) {
  if (!score.originalFinalis) return 0
  const letter = PITCH_NAMES.indexOf(
    score.originalFinalis as (typeof PITCH_NAMES)[number],
  )
  assert.ok(letter >= 0, 'original finalis must be a note letter')
  return letter
}

function assertReconstructs(notes: NumberedNote[], score: NumberedScore) {
  const finalisLetter = finalisLetterOf(score)
  for (const note of notes) {
    const reconstructed =
      score.referencePitchPosition + (note.degree - 1) + note.octave * 7
    assert.equal(
      reconstructed,
      note.normalizedPitchPosition,
      `degree ${note.degree} octave ${note.octave} must reconstruct normalized pitch ${note.normalizedPitchPosition}`,
    )
    assert.equal(
      reconstructed + finalisLetter,
      note.pitchPosition,
      `normalized pitch ${note.normalizedPitchPosition} must round-trip to source pitch ${note.pitchPosition}`,
    )
    assert.ok(note.degree >= 1 && note.degree <= 7)
  }
}

function sourceSemitone(note: NumberedNote) {
  return absoluteSemitone(
    note.pitchPosition,
    alterationOf(note.sourceAccidental),
  )
}

function normalizedSemitone(note: NumberedNote) {
  return absoluteSemitone(
    note.normalizedPitchPosition,
    alterationOf(note.accidental),
  )
}

function assertIntervalsPreserved(notes: NumberedNote[], score: NumberedScore) {
  assert.equal(score.status, 'normalized')
  const finalisLetter = finalisLetterOf(score)

  for (const note of notes) {
    const expectedAlteration =
      alterationOf(note.sourceAccidental) -
      modalReferenceAlteration(score.mode, finalisLetter, note.degree)
    assert.equal(
      alterationOf(note.accidental),
      expectedAlteration,
      'the displayed accidental must be relative to the modal reference',
    )
  }

  for (let index = 1; index < notes.length; index += 1) {
    const previous = notes[index - 1]
    const note = notes[index]
    assert.equal(
      note.normalizedPitchPosition - previous.normalizedPitchPosition,
      note.pitchPosition - previous.pitchPosition,
      'diatonic intervals must survive transposition',
    )
  }
}

test('modal finalis mapping covers all eight modes', () => {
  const expected: Array<[number, string]> = [
    [1, 'D'],
    [2, 'D'],
    [3, 'E'],
    [4, 'E'],
    [5, 'F'],
    [6, 'F'],
    [7, 'G'],
    [8, 'G'],
  ]
  for (const [mode, finalis] of expected) {
    assert.equal(PITCH_NAMES[finalisLetterForMode(mode)], finalis)
  }
  for (const invalid of [null, undefined, '', '0', '9', 'p', 'd', 'e']) {
    assert.equal(parseMode(invalid), null)
  }
  assert.equal(parseFinalisLetter('d'), 1)
  assert.equal(parseFinalisLetter(' G '), 4)
  assert.equal(parseFinalisLetter('H'), null)
  assert.equal(parseFinalisLetter(''), null)
})

test('degrees and octaves map from pitch position', () => {
  assert.deepEqual(pitchPositionToDegree(4, 4), { degree: 1, octave: 0 })
  assert.deepEqual(pitchPositionToDegree(5, 4), { degree: 2, octave: 0 })
  assert.deepEqual(pitchPositionToDegree(11, 4), { degree: 1, octave: 1 })
  assert.deepEqual(pitchPositionToDegree(3, 4), { degree: 7, octave: -1 })
  assert.deepEqual(pitchPositionToDegree(-3, 4), { degree: 1, octave: -1 })
})

test('all eight modes normalize to C and keep their mode number', () => {
  const finales = ['D', 'D', 'E', 'E', 'F', 'F', 'G', 'G']
  const transpositions = [-2, -2, -4, -4, -5, -5, -7, -7]

  for (let mode = 1; mode <= 8; mode += 1) {
    const score = convertGabcToNumberedScore('(c4) Do(g) re(h)', String(mode))
    assert.equal(score.status, 'normalized')
    assert.equal(score.mode, mode)
    assert.equal(score.originalFinalis, finales[mode - 1])
    assert.equal(score.finalisSource, 'mode')
    assert.equal(score.normalizedFinalis, 'C')
    assert.equal(score.transpositionSemitones, transpositions[mode - 1])
    assertIntervalsPreserved(flattenNotes(score), score)
  }
})

test('modal scales normalize to the expected degrees and accidentals', () => {
  const natural = (gabc: string): Array<string | undefined> =>
    Array.from({ length: rawNotes(gabc).length }, () => undefined)
  const dorian = '(c4) Do(d) re(e) mi(f) fa(g) sol(h) la(i) si(j) do(k)'
  const phrygian = '(c4) Do(e) re(f) mi(g) fa(h) sol(i) la(j) si(k) do(l)'
  const lydian = '(c4) Do(f) re(g) mi(h) fa(i) sol(j) la(k) si(l) do(m)'
  const mixolydian = '(c4) Do(g) re(h) mi(i) fa(j) sol(k) la(l) si(m) do(n)'
  const sharpFourth: Array<string | undefined> = [
    undefined,
    undefined,
    undefined,
    'sharp',
    undefined,
    undefined,
    undefined,
    undefined,
  ]
  const examples: Array<{
    mode: string
    gabc: string
    accidentals: Array<string | undefined>
  }> = [
    { mode: '1', gabc: dorian, accidentals: natural(dorian) },
    { mode: '2', gabc: dorian, accidentals: natural(dorian) },
    { mode: '3', gabc: phrygian, accidentals: natural(phrygian) },
    { mode: '4', gabc: phrygian, accidentals: natural(phrygian) },
    { mode: '5', gabc: lydian, accidentals: sharpFourth },
    { mode: '6', gabc: lydian, accidentals: sharpFourth },
    { mode: '7', gabc: mixolydian, accidentals: natural(mixolydian) },
    { mode: '8', gabc: mixolydian, accidentals: natural(mixolydian) },
  ]

  for (const example of examples) {
    const score = convertGabcToNumberedScore(example.gabc, example.mode)
    assert.equal(score.status, 'normalized')
    const notes = flattenNotes(score)
    assert.deepEqual(
      notes.map((note) => note.degree),
      [1, 2, 3, 4, 5, 6, 7, 1],
    )
    assert.deepEqual(
      notes.map((note) => note.octave),
      [0, 0, 0, 0, 0, 0, 0, 1],
    )
    assert.deepEqual(
      notes.map((note) => note.accidental),
      example.accidentals,
    )
    assert.deepEqual(
      notes.map((note) => note.sourceAccidental),
      [undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined],
    )
    assertReconstructs(notes, score)
    assertIntervalsPreserved(notes, score)
  }
})

test('default modal degrees carry no accidental', () => {
  const cases: Array<{ mode: string; gabc: string; degrees: number[] }> = [
    { mode: '1', gabc: '(c4) Do(f) re(j)', degrees: [3, 7] },
    { mode: '3', gabc: '(c4) Do(f)', degrees: [2] },
    { mode: '5', gabc: '(c4) Do(ixi)', degrees: [4] },
    { mode: '7', gabc: '(c4) Do(m)', degrees: [7] },
  ]
  for (const example of cases) {
    const notes = flattenNotes(
      convertGabcToNumberedScore(example.gabc, example.mode),
    )
    assert.deepEqual(
      notes.map((note) => note.degree),
      example.degrees,
      example.gabc,
    )
    assert.deepEqual(
      notes.map((note) => note.accidental),
      example.degrees.map(() => undefined),
      example.gabc,
    )
  }
})

test('chromatic alterations outside the modal reference stay visible', () => {
  const cases: Array<{
    mode: string
    gabc: string
    degree: number
    accidental: string
  }> = [
    { mode: '1', gabc: '(c4) Do(f#f)', degree: 3, accidental: 'sharp' },
    { mode: '1', gabc: '(c4) Do(ixi)', degree: 6, accidental: 'flat' },
    { mode: '3', gabc: '(c4) Do(f#f)', degree: 2, accidental: 'sharp' },
    { mode: '5', gabc: '(c4) Do(i)', degree: 4, accidental: 'sharp' },
    { mode: '5', gabc: '(c4) Do(i#i)', degree: 4, accidental: 'double-sharp' },
    { mode: '7', gabc: '(c4) Do(f#f)', degree: 7, accidental: 'sharp' },
    { mode: '7', gabc: '(c4) Do(exe)', degree: 6, accidental: 'flat' },
  ]
  for (const example of cases) {
    const note = flattenNotes(
      convertGabcToNumberedScore(example.gabc, example.mode),
    )[0]
    assert.equal(note.degree, example.degree, example.gabc)
    assert.equal(note.accidental, example.accidental, example.gabc)
  }
})

test('natural signs follow the modal reference', () => {
  const lydian = flattenNotes(
    convertGabcToNumberedScore('(cb4) Do(i) re(iyi) mi(ixi)', '6'),
  )
  assert.deepEqual(
    lydian.map((note) => note.sourceAccidental),
    ['flat', 'natural', 'flat'],
  )
  assert.deepEqual(
    lydian.map((note) => note.accidental),
    [undefined, 'sharp', undefined],
  )

  const dorian = flattenNotes(
    convertGabcToNumberedScore('(c4) Do(ixi) re(iyi) mi(ixi)', '1'),
  )
  assert.deepEqual(
    dorian.map((note) => note.sourceAccidental),
    ['flat', 'natural', 'flat'],
  )
  assert.deepEqual(
    dorian.map((note) => note.accidental),
    ['flat', undefined, 'flat'],
  )
})

test('modal references transpose with the finalis', () => {
  // D Dorian: F and C are natural degrees.
  assert.equal(modalReferenceAlteration(1, 1, 3), 0)
  assert.equal(modalReferenceAlteration(1, 1, 7), 0)
  // C Dorian: the same pattern makes E-flat and B-flat the reference.
  assert.equal(modalReferenceAlteration(1, 0, 3), -1)
  assert.equal(modalReferenceAlteration(1, 0, 7), -1)
  // F Lydian expects B-flat; without a mode the natural letters are the reference.
  assert.equal(modalReferenceAlteration(5, 3, 4), -1)
  assert.equal(modalReferenceAlteration(null, 1, 6), 0)
})

test('octave transposition keeps the same modal numbers', () => {
  const low = flattenNotes(
    convertGabcToNumberedScore('(c4) Do(d) re(e) mi(f)', '1'),
  )
  const high = flattenNotes(
    convertGabcToNumberedScore('(c4) Do(k) re(l) mi(m)', '1'),
  )
  assert.deepEqual(
    low.map((note) => note.degree),
    high.map((note) => note.degree),
  )
  assert.deepEqual(
    low.map((note) => note.accidental),
    high.map((note) => note.accidental),
  )
  assert.deepEqual(
    high.map((note) => note.pitchPosition),
    low.map((note) => note.pitchPosition + 7),
  )
  assert.deepEqual(
    low.map((note) => note.octave),
    high.map((note) => note.octave),
  )
})

test('a diatonic scale converts to the expected modal numbers', () => {
  const score = convertGabcToNumberedScore(
    '(c4) Do(g) re(h) mi(i) fa(j) sol(k) la(l) si(m) do(n)',
    '8',
  )
  assert.equal(score.status, 'normalized')
  assert.equal(score.mode, 8)
  assert.equal(score.originalFinalis, 'G')
  assert.equal(score.finalisSource, 'mode')
  assert.equal(score.normalizedFinalis, 'C')
  assert.equal(score.transpositionSemitones, -7)
  assert.equal(score.noteCount, 8)

  const notes = flattenNotes(score)
  assert.deepEqual(
    notes.map((note) => note.degree),
    [1, 2, 3, 4, 5, 6, 7, 1],
  )
  assert.deepEqual(
    notes.map((note) => note.octave),
    [0, 0, 0, 0, 0, 0, 0, 1],
  )
  assert.deepEqual(
    notes.map((note) => note.pitchPosition),
    [11, 12, 13, 14, 15, 16, 17, 18],
  )
  assert.deepEqual(
    notes.map((note) => note.normalizedPitchPosition),
    [7, 8, 9, 10, 11, 12, 13, 14],
  )
  assert.equal(notes[6].accidental, undefined)
  assertReconstructs(notes, score)
  assertIntervalsPreserved(notes, score)
})

test('a non-c4 clef converts by sounding pitch', () => {
  // Chant 18 is written in f3: its first GABC note is D, the mode II finalis.
  const record = chant(18)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  const notes = flattenNotes(score)
  assert.equal(score.status, 'normalized')
  assert.equal(score.mode, 2)
  assert.equal(score.originalFinalis, 'D')
  assert.equal(notes[0].pitchStep, 2)
  assert.equal(letterOfPitchPosition(notes[0].pitchPosition), 1)
  assert.equal(notes[0].degree, 1)
  assert.equal(notes[0].octave, 0)
  assertReconstructs(notes, score)
})

test('flats, naturals, and sharps keep source and normalized accidentals apart', () => {
  const score = convertGabcToNumberedScore('(c4) Do(ixiiyii#i)', '8')
  const notes = flattenNotes(score)
  assert.equal(score.status, 'normalized')
  assert.equal(notes.length, 3)
  assert.deepEqual(
    notes.map((note) => note.sourceAccidental),
    ['flat', 'natural', 'sharp'],
  )
  assert.deepEqual(
    notes.map((note) => note.accidental),
    ['flat', undefined, 'sharp'],
  )
  assert.deepEqual(
    notes.map((note) => note.degree),
    [3, 3, 3],
  )
  assertReconstructs(notes, score)
  assertIntervalsPreserved(notes, score)
})

test('accidental persistence, natural cancellation, and resets match the source', () => {
  const persistent = convertGabcToNumberedScore(
    '(c4) Do(ix/i/i) re(iyi)',
    '8',
  )
  const persistentNotes = flattenNotes(persistent)
  assert.deepEqual(
    persistentNotes.map((note) => note.sourceAccidental),
    ['flat', 'flat', 'natural'],
  )
  assert.deepEqual(
    persistentNotes.map((note) => note.accidental),
    ['flat', 'flat', undefined],
  )
  assert.deepEqual(
    persistentNotes.map((note) => note.degree),
    [3, 3, 3],
  )

  const resetByWord = convertGabcToNumberedScore('(c4) Do(ix/i) re(i)', '8')
  assert.deepEqual(
    flattenNotes(resetByWord).map((note) => note.sourceAccidental),
    ['flat', undefined],
  )

  const resetByDivider = convertGabcToNumberedScore(
    '(c4) Do(ix) (,) (i)',
    '8',
  )
  assert.deepEqual(
    flattenNotes(resetByDivider).map((note) => note.sourceAccidental),
    [undefined],
  )
})

test('B durum and B molle are preserved without musica ficta', () => {
  const natural = convertGabcToNumberedScore('(c4) Do(d) la(i)', '1')
  const flat = convertGabcToNumberedScore('(c4) Do(d) la(ixi)', '1')
  const naturalNotes = flattenNotes(natural)
  const flatNotes = flattenNotes(flat)

  assert.equal(naturalNotes[1].degree, 6)
  assert.equal(flatNotes[1].degree, 6)
  assert.equal(naturalNotes[1].sourceAccidental, undefined)
  assert.equal(naturalNotes[1].accidental, undefined)
  assert.equal(flatNotes[1].sourceAccidental, 'flat')
  assert.equal(flatNotes[1].accidental, 'flat')
  assert.equal(
    normalizedSemitone(naturalNotes[1]) - normalizedSemitone(flatNotes[1]),
    1,
  )
  assert.equal(
    letterOfPitchPosition(naturalNotes[1].normalizedPitchPosition),
    letterOfPitchPosition(flatNotes[1].normalizedPitchPosition),
  )
})

test('tritones are transposed, not corrected by musica ficta', () => {
  // F Lydian: F-B is a tritone; after normalization it is C-F#, still a tritone.
  const score = convertGabcToNumberedScore('(c4) Do(f) si(i)', '5')
  const notes = flattenNotes(score)
  assert.equal(notes[0].degree, 1)
  assert.equal(notes[1].degree, 4)
  assert.equal(notes[1].sourceAccidental, undefined)
  assert.equal(notes[1].accidental, 'sharp')
  assert.equal(
    normalizedSemitone(notes[1]) - normalizedSemitone(notes[0]),
    6,
  )
  assert.equal(sourceSemitone(notes[1]) - sourceSemitone(notes[0]), 6)
})

test('C-flat and B-sharp keep their diatonic letter across the octave boundary', () => {
  // D Dorian: Cb is a flat seventh, not a B; B# is a sharp sixth, not a C.
  const cb = flattenNotes(convertGabcToNumberedScore('(c4) Do(jxj)', '1'))[0]
  assert.equal(cb.sourceAccidental, 'flat')
  assert.equal(cb.degree, 7)
  assert.equal(cb.accidental, 'flat')

  const bSharp = flattenNotes(
    convertGabcToNumberedScore('(c4) Do(i#i)', '1'),
  )[0]
  assert.equal(bSharp.sourceAccidental, 'sharp')
  assert.equal(bSharp.degree, 6)
  assert.equal(bSharp.accidental, 'sharp')
})

test('double accidentals are represented instead of discarded', () => {
  // B-sharp is a double-sharp fourth against the B-flat of the mode V reference.
  const score = convertGabcToNumberedScore('(c4) Do(i#i)', '5')
  assert.equal(score.status, 'normalized')
  const note = flattenNotes(score)[0]
  assert.equal(note.sourceAccidental, 'sharp')
  assert.equal(note.degree, 4)
  assert.equal(note.accidental, 'double-sharp')
})

test('register dots follow the normalized finalis across octave boundaries', () => {
  const score = convertGabcToNumberedScore(
    '(c4) la(a) si(b) do(c) re(d) mi(e) fa(f) sol(g) la(h) si(i) do(j) re(k) mi(l) fa(m) sol(n)',
    '1',
  )
  assert.equal(score.status, 'normalized')
  const notes = flattenNotes(score)
  assert.deepEqual(
    notes.map((note) => note.degree),
    [5, 6, 7, 1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4],
  )
  assert.deepEqual(
    notes.map((note) => note.octave),
    [-1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
  )
  assertReconstructs(notes, score)
})

test('missing, invalid, explicit, and conflicting metadata are explicit', () => {
  const missing = convertGabcToNumberedScore('(c4) Do(g) re(h)', null)
  assert.equal(missing.status, 'unresolved')
  assert.equal(missing.mode, null)
  assert.equal(missing.originalFinalis, null)
  assert.equal(missing.finalisSource, 'unknown')
  assert.equal(missing.normalizedFinalis, null)
  assert.equal(missing.transpositionSemitones, null)
  assert.ok(missing.message?.includes('C = 1'))
  const missingNotes = flattenNotes(missing)
  assert.equal(missingNotes[0].degree, 5)
  assert.equal(missingNotes[0].normalizedPitchPosition, missingNotes[0].pitchPosition)
  assertReconstructs(missingNotes, missing)

  for (const invalid of ['', '0', '9', 'p', 'd', 'e']) {
    const score = convertGabcToNumberedScore('(c4) Do(g)', invalid)
    assert.equal(score.status, 'unresolved', `mode "${invalid}" is unresolved`)
    assert.equal(score.normalizedFinalis, null)
  }

  const explicit = convertGabcToNumberedScore('(c4) Do(g)', null, 'D')
  assert.equal(explicit.status, 'normalized')
  assert.equal(explicit.mode, null)
  assert.equal(explicit.originalFinalis, 'D')
  assert.equal(explicit.finalisSource, 'explicit')
  assert.equal(explicit.normalizedFinalis, 'C')
  assert.equal(explicit.transpositionSemitones, -2)

  const confirmed = convertGabcToNumberedScore('(c4) Do(g)', '1', 'D')
  assert.equal(confirmed.status, 'normalized')
  assert.equal(confirmed.finalisSource, 'mode')

  const conflict = convertGabcToNumberedScore('(c4) Do(g)', '1', 'E')
  assert.equal(conflict.status, 'conflict')
  assert.equal(conflict.normalizedFinalis, null)
  assert.equal(conflict.transpositionSemitones, null)
  assert.ok(conflict.message?.includes('D'))
  assert.ok(conflict.message?.includes('E'))
  assertReconstructs(flattenNotes(conflict), conflict)

  const invalidExplicit = convertGabcToNumberedScore('(c4) Do(g)', null, 'H')
  assert.equal(invalidExplicit.status, 'unresolved')
  assert.ok(invalidExplicit.message?.includes('H'))

  const invalidExplicitWithMode = convertGabcToNumberedScore(
    '(c4) Do(g)',
    '1',
    'H',
  )
  assert.equal(invalidExplicitWithMode.status, 'conflict')
})

test('unresolved chants show absolute-C numbers without claiming a finalis', () => {
  const record = chant(64)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  assert.equal(score.status, 'unresolved')
  assert.equal(score.mode, null)
  assert.equal(score.normalizedFinalis, null)
  assert.equal(score.finalisSource, 'unknown')
  assert.equal(score.transpositionSemitones, null)
  assert.ok(score.lines.length > 0)

  const notes = flattenNotes(score)
  for (const note of notes) {
    assert.equal(note.normalizedPitchPosition, note.pitchPosition)
    assert.equal(normalizedSemitone(note), sourceSemitone(note))
    if (note.sourceAccidental !== 'natural') {
      assert.equal(note.accidental, note.sourceAccidental)
    }
    if (note.degree === 1) {
      assert.equal(letterOfPitchPosition(note.pitchPosition), 0)
    }
  }
  assertReconstructs(notes, score)
})

test('real chants preserve every source pitch and accidental', () => {
  const sampleIds = [
    1, 2, 3, 4, 5, 6, 7, 8, 18, 71, 132, 181, 1747, 1862,
  ]
  for (const id of sampleIds) {
    const record = chant(id)
    const parsed = rawNotes(record.gabc)
    const score = convertGabcToNumberedScore(record.gabc, record.mode)
    const converted = flattenNotes(score)

    assert.equal(score.noteCount, parsed.length, `chant ${id} note count`)
    assert.equal(converted.length, parsed.length, `chant ${id} converted notes`)
    assertReconstructs(converted, score)

    for (let index = 0; index < parsed.length; index += 1) {
      assert.equal(converted[index].pitchPosition, parsed[index].pitchPosition)
      assert.equal(converted[index].pitchStep, parsed[index].pitchStep)
      assert.equal(
        converted[index].sourceAccidental,
        parsed[index].accidental,
      )
    }

    const syllableNotes = score.lines.reduce(
      (total, line) =>
        total +
        line.syllables.reduce(
          (sum, syllable) =>
            sum +
            syllable.neumes.reduce(
              (inner, neume) => inner + neume.notes.length,
              0,
            ),
          0,
        ),
      0,
    )
    assert.equal(syllableNotes, parsed.length, `chant ${id} syllable alignment`)

    const mode = parseMode(record.mode)
    if (score.status === 'normalized') {
      assert.ok(mode !== null)
      assert.equal(
        score.originalFinalis,
        PITCH_NAMES[finalisLetterForMode(mode)],
      )
      assertIntervalsPreserved(converted, score)
      for (const note of converted) {
        if (note.degree === 1) {
          assert.equal(
            letterOfPitchPosition(note.pitchPosition),
            finalisLetterForMode(mode),
            `chant ${id} degree 1 must be the finalis letter`,
          )
        }
      }
    } else {
      assert.equal(score.normalizedFinalis, null)
    }
  }
})

test('normalization preserves original pitch spelling and transposition', () => {
  const record = chant(132)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  assert.equal(score.status, 'normalized')
  const transposition = score.transpositionSemitones
  assert.ok(transposition !== null)
  const finalisLetter = finalisLetterOf(score)
  assert.equal(transposition, -absoluteSemitone(finalisLetter))

  for (const note of flattenNotes(score)) {
    assert.equal(
      note.normalizedPitchPosition + finalisLetter,
      note.pitchPosition,
    )
    assert.equal(note.pitchStep, ((sourceSemitone(note) % 12) + 12) % 12)
  }
  assertIntervalsPreserved(flattenNotes(score), score)
})

test('accidentals appear in real chants', () => {
  const record = chant(5)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  const flat = flattenNotes(score).find(
    (note) => note.sourceAccidental === 'flat',
  )
  assert.ok(flat, 'chant 5 contains a source flat')
  assert.equal(flat.accidental, 'flat')
  assert.equal(flat.degree, 3)
})

test('short pauses, major boundaries, punctuation, and hyphens survive', () => {
  const record = chant(132)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  const boundaries = new Set(score.lines.map((line) => line.boundary))
  assert.ok(boundaries.has('short'))
  assert.ok(boundaries.has('major'))
  assert.equal(score.lines.at(-1)?.boundary, 'major')

  const lyrics = score.lines
    .flatMap((line) => line.syllables.map((syllable) => syllable.text))
    .join(' ')
  for (const mark of [',', ':', '.']) {
    assert.ok(lyrics.includes(mark), `lyric punctuation ${mark} survives`)
  }

  const syllables = score.lines.flatMap((line) => line.syllables)
  const le = syllables.find((syllable) => syllable.text === 'le')
  const va = syllables.find((syllable) => syllable.text === 'vá')
  const vi = syllables.find((syllable) => syllable.text === 'vi')
  assert.equal(le?.hyphen, true)
  assert.equal(va?.hyphen, true)
  assert.equal(vi?.hyphen, false)
})

test('liturgical annotations and versicle signs are normalised', () => {
  assert.equal(normalizeRubric('<sp>V/</sp>.'), '℣.')
  assert.equal(normalizeRubric('<i>Ps.</i>'), 'Ps.')
  assert.equal(normalizeRubric('Hic~genuflectitur.'), 'Hic genuflectitur.')

  const score = convertGabcToNumberedScore(chant(181).gabc, chant(181).mode)
  const annotations = score.lines.flatMap((line) => [
    ...line.annotations,
    ...line.syllables.flatMap((syllable) => syllable.annotations),
  ])
  assert.ok(
    annotations.some((annotation) =>
      annotation.includes('Hic genuflectitur'),
    ),
  )
  assert.ok(annotations.some((annotation) => annotation.includes('℣')))
})

test('no GABC text is interpreted as markup', () => {
  const record = chant(181)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  const all = JSON.stringify(score)
  assert.ok(!all.includes('<i>'))
  assert.ok(!all.includes('<sp>'))
})

test('a broad sample of the dataset converts without errors', () => {
  const step = Math.max(1, Math.floor(dataset.chants.length / 300))
  let checked = 0
  let normalized = 0
  let unresolved = 0
  for (let index = 0; index < dataset.chants.length; index += step) {
    const record = dataset.chants[index]
    if (!record.gabc?.trim()) continue
    const parsed = rawNotes(record.gabc)
    const score = convertGabcToNumberedScore(record.gabc, record.mode)
    assertReconstructs(flattenNotes(score), score)
    assert.equal(score.noteCount, parsed.length, `chant ${record.id} note count`)
    assert.equal(
      score.lines.length > 0,
      parsed.length > 0,
      `chant ${record.id} has lines when it has notes`,
    )
    assert.equal(
      score.normalizedFinalis === 'C',
      score.status === 'normalized',
      `chant ${record.id} finalis status`,
    )
    if (score.status === 'normalized') {
      normalized += 1
      assertIntervalsPreserved(flattenNotes(score), score)
    } else {
      unresolved += 1
      assert.equal(score.transpositionSemitones, null)
    }
    checked += 1
  }
  assert.ok(checked >= 250, `checked ${checked} chants`)
  assert.ok(normalized > 0)
  assert.ok(unresolved > 0)
})

test('pagination fills each page with whole lines only', () => {
  const pages = paginate([100, 100, 100, 100, 100], 250, 0)
  assert.deepEqual(pages, [
    [0, 2],
    [2, 4],
    [4, 5],
  ])
})

test('pagination counts the gap between lines', () => {
  assert.deepEqual(paginate([100, 100, 100], 210, 10), [
    [0, 2],
    [2, 3],
  ])
})

test('pagination gives an oversized line its own page instead of splitting it', () => {
  assert.deepEqual(paginate([1000, 100], 500, 10), [
    [0, 1],
    [1, 2],
  ])
})

test('pagination produces no pages for no lines', () => {
  assert.deepEqual(paginate([], 500, 10), [])
})

test('C and F clefs at different positions change the sounding pitch', () => {
  const stepAt = (clef: string) => rawNotes(`(${clef}) x(g)`)[0].pitchStep
  assert.deepEqual(
    ['c1', 'c2', 'c3', 'c4', 'f2', 'f3', 'f4'].map(stepAt),
    [5, 2, 11, 7, 7, 4, 0],
  )
  assert.notEqual(stepAt('c3'), stepAt('c4'))
  assert.notEqual(stepAt('f3'), stepAt('f4'))
})

test('a clef change applies only to the notes that follow it', () => {
  const notes = rawNotes('(c4) A(g) B(g) (c3) C(g) D(g)')
  assert.deepEqual(
    notes.map((note) => note.pitchStep),
    [7, 7, 11, 11],
  )
  const score = convertGabcToNumberedScore(
    '(c4) Do(g) re(h) (c3) mi(g) fa(h)',
    '8',
  )
  assert.equal(score.status, 'normalized')
  assert.deepEqual(
    score.clefs.map((clef) => [clef.type, clef.sourceGabc]),
    [
      ['C', 'c4'],
      ['C', 'c3'],
    ],
  )
  assertReconstructs(flattenNotes(score), score)
  assertIntervalsPreserved(flattenNotes(score), score)
})

test('a real chant keeps its initial clef and mid-chant change', () => {
  const parsed = parseGabc(chant(1747).gabc)
  const clefs = parsed.flatMap((element) =>
    element.kind === 'clef' ? [element.clef] : [],
  )
  assert.deepEqual(
    clefs.map((clef) => [clef.type, clef.sourceGabc]),
    [
      ['F', 'f3'],
      ['C', 'c4'],
    ],
  )
})

test('notes wrap from B to C under a C clef', () => {
  const notes = rawNotes('(c3) a(g) b(h)')
  assert.deepEqual(
    notes.map((note) => note.pitchStep),
    [11, 0],
  )
})

test('an accidental under an F clef is kept in the source pitch', () => {
  const natural = rawNotes('(f3) a(g) b(i)')[1]
  assert.equal(natural.accidental, undefined)
  const flat = rawNotes('(f3) a(g) b(ixi)')[1]
  assert.equal(flat.accidental, 'flat')
  assert.equal(flat.pitchStep, 6)
})

test('flat clefs keep their default accidental as a source accidental', () => {
  const score = convertGabcToNumberedScore('(cb4) Do(f) si(i)', '6')
  const notes = flattenNotes(score)
  assert.equal(score.clefs[0].type, 'C')
  assert.equal(score.clefs[0].flat, true)
  assert.equal(notes[1].sourceAccidental, 'flat')
  assert.equal(notes[1].pitchStep, 10)
  // B-flat against F is natural once F is normalized to C.
  assert.equal(notes[1].accidental, undefined)
  assertIntervalsPreserved(notes, score)
  assertReconstructs(notes, score)
})

test('a flat clef does not alter other staff positions', () => {
  const notes = rawNotes('(cb4) A(g) B(i)')
  assert.equal(notes[0].accidental, undefined)
  assert.equal(notes[1].accidental, 'flat')
})

test('real flat-clef chants no longer show a spurious accidental', () => {
  const record = chant(1976)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  const bFlat = flattenNotes(score).filter(
    (note) => note.pitchStep === 10 && note.sourceAccidental === 'flat',
  )
  assert.ok(bFlat.length > 0, 'chant 1976 should contain source B-flats')
  for (const note of bFlat) {
    assert.equal(note.accidental, undefined)
  }
  assertIntervalsPreserved(flattenNotes(score), score)
})

test('Gloria Patri is a distinct section in real imported verse text', () => {
  const tex = chant(8752).tex_verses
  const structure = analyzeLiturgicalText(tex)
  assert.ok(structure.gloriaPatri, 'Gloria Patri should be recognized')
  assert.equal(structure.gloriaPatri.complete, true)
  assert.equal(structure.gloriaPatri.phrases.length, 2)
  assert.ok(structure.gloriaPatri.phrases[0].text.startsWith('Gloria Patri'))
  assert.ok(structure.gloriaPatri.phrases[1].text.startsWith('Sicut erat'))
  assert.deepEqual(
    structure.verses.map((verse) => verse.number),
    [2, 3, 4, 5],
  )
  assert.equal(structure.termination.status, 'unresolved')
  for (const phrase of structure.gloriaPatri.phrases) {
    assert.ok(!/euouae/i.test(phrase.text))
  }
})

test('an incomplete Gloria is flagged without inventing the missing phrase', () => {
  const structure = analyzeLiturgicalText(
    '2. Laudate Dominum \\\\ 3. Gloria Patri, et Filio. Amen.',
  )
  assert.ok(structure.gloriaPatri)
  assert.equal(structure.gloriaPatri.complete, false)
  assert.equal(structure.gloriaPatri.phrases.length, 1)
  assert.equal(structure.verses.length, 1)
})

test('Gloria phrases keep their two textual phrases separate', () => {
  const structure = analyzeLiturgicalText(
    'Gloria Patri, et Filio, et Spiritui Sancto. \\\\ Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.',
  )
  assert.ok(structure.gloriaPatri)
  assert.equal(structure.gloriaPatri.complete, true)
  assert.equal(structure.gloriaPatri.phrases[0].text, 'Gloria Patri, et Filio, et Spiritui Sancto.')
  assert.ok(structure.gloriaPatri.phrases[1].text.startsWith('Sicut erat'))
})

test('Gloria recognition preserves the original imported source', () => {
  const structure = analyzeLiturgicalText(chant(8752).tex_verses)
  assert.ok(structure.gloriaPatri)
  for (const phrase of structure.gloriaPatri.phrases) {
    assert.ok(phrase.source.length > 0)
    assert.notEqual(phrase.source, phrase.text)
  }
})

test('termination selection stays explicit and unresolved when ambiguous', () => {
  const missing = resolveTermination({})
  assert.equal(missing.status, 'unresolved')
  assert.equal(missing.selected, null)

  const single = resolveTermination({ variants: ['finalis C'] })
  assert.equal(single.status, 'resolved')
  assert.equal(single.selected, 'finalis C')

  const ambiguous = resolveTermination({ variants: ['finalis C', 'finalis D'] })
  assert.equal(ambiguous.status, 'unresolved')
  assert.equal(ambiguous.selected, null)
  assert.deepEqual(ambiguous.variants, ['finalis C', 'finalis D'])
})

test('EUOUAE is termination metadata, never sung lyrics', () => {
  const structure = analyzeLiturgicalText(
    '6. Gloria Patri, et Filio, et Spiritui Sancto. EUOUAE',
  )
  assert.ok(structure.gloriaPatri)
  assert.equal(structure.gloriaPatri.phrases[0].text.includes('EUOUAE'), false)
  assert.equal(structure.termination.euouae, 'EUOUAE')
  assert.equal(structure.termination.status, 'unresolved')
  assert.ok(structure.gloriaPatri.phrases[0].source.includes('EUOUAE'))
})

test('Gloria lyrics and pitches pass through the normalization pipeline', () => {
  const gabc =
    '(c4) Glo(g)ri(h)a(i) Pa(j)tri(k) (,) et(h) Fi(g)li(h)o(i) (::)'
  const score = convertGabcToNumberedScore(gabc, '1')
  assert.equal(score.status, 'normalized')
  assert.equal(score.doxology, undefined)
  const syllables = score.lines.flatMap((line) => line.syllables)
  assert.equal(
    syllables.map((syllable) => syllable.text).join(' '),
    'Glo ri a Pa tri et Fi li o',
  )
  for (const syllable of syllables) {
    for (const neume of syllable.neumes) {
      for (const note of neume.notes) {
        assert.ok(note.sourceGabc.length > 0)
      }
    }
  }
  const notes = flattenNotes(score)
  assertReconstructs(notes, score)
  assertIntervalsPreserved(notes, score)
})

function sungText(score: NumberedScore) {
  return score.lines
    .flatMap((line) => line.syllables)
    .map((syllable) => syllable.text + (syllable.hyphen ? '' : ' '))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

test('an abbreviated Gloria is reported, not spread across the termination neumes', () => {
  const record = chant(4021)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  const rawNoteCount = rawNotes(record.gabc).length

  assert.equal(score.noteCount, rawNoteCount)
  assert.equal(flattenNotes(score).length, rawNoteCount)
  assert.ok(score.doxology, 'the abbreviated doxology should be reported')
  assert.equal(score.doxology.reason, 'melody-not-encoded')
  assert.equal(
    score.doxology.text,
    'Glória Patri, et Fílio, et Spirítui Sancto. Sicut erat in princípio, et nunc, et semper, et in sǽcula sæculórum. Amen.',
  )

  const syllables = score.lines.flatMap((line) => line.syllables)
  assert.ok(sungText(score).endsWith('Glória Patri.'))
  assert.ok(!/Sicut erat|et Fílio|EUOUAE/i.test(sungText(score)))

  // The source's own lyrics must keep their notes; no text-only syllables.
  for (const syllable of syllables) {
    if (syllable.text) {
      assert.ok(
        syllable.neumes.length > 0,
        `"${syllable.text}" must keep its source neumes`,
      )
    }
  }

  // The EUOUAE notes are preserved, but the mnemonic is not sung.
  const termination = syllables.filter((syllable) => syllable.text === '')
  assert.ok(termination.length > 0)
  assert.ok(termination.every((syllable) => syllable.neumes.length > 0))
  assert.deepEqual(
    termination.map((syllable) => syllable.annotations.at(-1)),
    ['E', 'u', 'o', 'u', 'a', 'e'],
  )
  assert.ok(!syllables.some((syllable) => /euouae/i.test(syllable.text)))

  assertReconstructs(flattenNotes(score), score)
  assertIntervalsPreserved(flattenNotes(score), score)
})

test('an abbreviated Gloria in another mode keeps every source note', () => {
  const gabc =
    '(c4) Glo(g)ri(h)a(i) Pa(j)tri(k) (::) E(l) u(l) o(l) u(l) a(l) e(l) (::)'
  const score = convertGabcToNumberedScore(gabc, '1')
  assert.equal(score.status, 'normalized')
  assert.ok(score.doxology)
  assert.equal(score.noteCount, rawNotes(gabc).length)

  const syllables = score.lines.flatMap((line) => line.syllables)
  assert.deepEqual(
    syllables
      .filter((syllable) => syllable.text)
      .map((syllable) => syllable.text),
    ['Glo', 'ri', 'a', 'Pa', 'tri'],
  )
  const termination = syllables.filter((syllable) => !syllable.text)
  assert.equal(termination.length, 6)
  assert.deepEqual(
    termination.map((syllable) => syllable.annotations.at(-1)),
    ['E', 'u', 'o', 'u', 'a', 'e'],
  )
  for (const syllable of syllables) {
    if (syllable.text) assert.ok(syllable.neumes.length > 0)
  }
  assertReconstructs(flattenNotes(score), score)
  assertIntervalsPreserved(flattenNotes(score), score)
})

test('a Gloria incipit marked G.P. is reported even without EUOUAE', () => {
  const gabc = '(c4) Glo(g)ri(h)a(i) Pa(j)tri(k) <i>G.P.</i> (::)'
  const score = convertGabcToNumberedScore(gabc, '1')
  assert.ok(score.doxology)
  assert.equal(score.noteCount, rawNotes(gabc).length)

  const syllables = score.lines.flatMap((line) => line.syllables)
  assert.ok(!syllables.some((syllable) => /g\.?\s*p\.?/i.test(syllable.text)))
  assert.ok(!syllables.some((syllable) => syllable.text === ''))
})

test('multi-part GABC is joined into one plain score', () => {
  const record = chant(7631)
  const parts = JSON.parse(record.gabc) as Array<[string, string]>
  const normalized = normalizeGabc(record.gabc)

  assert.ok(!normalized.trimStart().startsWith('['))
  assert.ok(!normalized.includes('\\u00ed'))
  assert.ok(!normalized.includes('\\begin'))
  assert.ok(normalized.includes('(cb4)O(f) Crux'))
  assert.equal(
    normalized,
    parts
      .filter(([kind]) => kind === 'gabc')
      .map(([, body]) => body.trim())
      .join(' '),
  )
})

test('plain GABC is returned unchanged', () => {
  const gabc = '(c4) Test(g) score(h)'
  assert.equal(normalizeGabc(gabc), gabc)
})

test('a full Gloria already present in the source is left unchanged', () => {
  const record = chant(7277)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  const text = sungText(score)

  assert.equal(score.doxology, undefined)
  assert.ok(text.includes('Glória Patri, et Fílio et Spirítui Sancto.'))
  assert.ok(text.includes('Sicut erat in princípio, et nunc et semper'))
  assert.equal(text.match(/Glória Patri/g)?.length, 1)
  assert.equal(text.match(/Sicut erat/g)?.length, 1)
})

