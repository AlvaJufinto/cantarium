import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  convertGabcToNumberedScore,
  normalizeRubric,
} from '../src/features/chant-notation/converters/gabc-to-number.ts'
import {
  finalisLetterForMode,
  letterOfPitchPosition,
  parseMode,
  PITCH_NAMES,
  pitchPositionToDegree,
} from '../src/features/chant-notation/converters/modal-scale.ts'
import { parseGabc } from '../src/features/chant-notation/parsers/gabc-parser.ts'
import { paginate } from '../src/features/chant-notation/document/paginate.ts'
import type { NumberedNote } from '../src/features/chant-notation/types/notation.ts'

interface ChantRecord {
  id: number
  incipit: string
  mode: string | null
  gabc: string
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

function flattenNotes(score: ReturnType<typeof convertGabcToNumberedScore>) {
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

function assertReconstructs(
  notes: NumberedNote[],
  referencePitchPosition: number,
) {
  for (const note of notes) {
    const reconstructed =
      referencePitchPosition + (note.degree - 1) + note.octave * 7
    assert.equal(
      reconstructed,
      note.pitchPosition,
      `degree ${note.degree} octave ${note.octave} must reconstruct pitch position ${note.pitchPosition}`,
    )
    assert.ok(note.degree >= 1 && note.degree <= 7)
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
})

test('degrees and octaves map from pitch position', () => {
  assert.deepEqual(pitchPositionToDegree(4, 4), { degree: 1, octave: 0 })
  assert.deepEqual(pitchPositionToDegree(5, 4), { degree: 2, octave: 0 })
  assert.deepEqual(pitchPositionToDegree(11, 4), { degree: 1, octave: 1 })
  assert.deepEqual(pitchPositionToDegree(3, 4), { degree: 7, octave: -1 })
  assert.deepEqual(pitchPositionToDegree(-3, 4), { degree: 1, octave: -1 })
})

test('a diatonic scale converts to the expected modal numbers', () => {
  const score = convertGabcToNumberedScore(
    '(c4) Do(g) re(h) mi(i) fa(j) sol(k) la(l) si(m) do(n)',
    '8',
  )
  assert.equal(score.mode, 8)
  assert.equal(score.finalis, 'G')
  assert.equal(score.finalisSource, 'mode')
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
  assertReconstructs(notes, score.referencePitchPosition)
})

test('a non-c4 clef converts by sounding pitch', () => {
  // Chant 18 is written in f3: its first GABC note is D, the mode II finalis.
  const record = chant(18)
  const score = convertGabcToNumberedScore(record.gabc, record.mode)
  const notes = flattenNotes(score)
  assert.equal(score.mode, 2)
  assert.equal(notes[0].pitchStep, 2)
  assert.equal(letterOfPitchPosition(notes[0].pitchPosition), 1)
  assert.equal(notes[0].degree, 1)
  assert.equal(notes[0].octave, 0)
  assertReconstructs(notes, score.referencePitchPosition)
})

test('flats, naturals, and sharps are preserved', () => {
  const score = convertGabcToNumberedScore('(c4) Do(ixiiyii#i)', '8')
  const notes = flattenNotes(score)
  assert.equal(notes.length, 3)
  assert.deepEqual(
    notes.map((note) => note.accidental),
    ['flat', 'natural', 'sharp'],
  )
  assert.equal(notes[0].degree, 3)
  assert.equal(notes[1].degree, 3)
  assert.equal(notes[2].degree, 3)
  assertReconstructs(notes, score.referencePitchPosition)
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
    assertReconstructs(converted, score.referencePitchPosition)

    for (let index = 0; index < parsed.length; index += 1) {
      assert.equal(converted[index].pitchPosition, parsed[index].pitchPosition)
      assert.equal(converted[index].pitchStep, parsed[index].pitchStep)
      assert.equal(converted[index].accidental, parsed[index].accidental)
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
    if (mode !== null) {
      for (const note of converted) {
        if (note.degree === 1) {
          assert.equal(
            letterOfPitchPosition(note.pitchPosition),
            finalisLetterForMode(mode),
            `chant ${id} degree 1 must be the finalis letter`,
          )
        }
      }
    }
  }
})

test('accidentals appear in real chants', () => {
  const score = convertGabcToNumberedScore(chant(5).gabc, chant(5).mode)
  const flat = flattenNotes(score).find((note) => note.accidental === 'flat')
  assert.ok(flat, 'chant 5 contains a flat')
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
  for (let index = 0; index < dataset.chants.length; index += step) {
    const record = dataset.chants[index]
    if (!record.gabc?.trim()) continue
    const parsed = rawNotes(record.gabc)
    const score = convertGabcToNumberedScore(record.gabc, record.mode)
    assertReconstructs(flattenNotes(score), score.referencePitchPosition)
    assert.equal(score.noteCount, parsed.length, `chant ${record.id} note count`)
    assert.equal(
      score.lines.length > 0,
      parsed.length > 0,
      `chant ${record.id} has lines when it has notes`,
    )
    checked += 1
  }
  assert.ok(checked >= 250, `checked ${checked} chants`)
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
