import datasetUrl from '../../data/chants/gregobase.json?url'
import { formatMode } from '../lib/notation/mode'
import type {
  Chant,
  ChantSource,
  ChantSourceReference,
  ChantTag,
  GregobaseDataset,
} from '../types/gregobase'

let datasetPromise: Promise<GregobaseDataset> | null = null

export function loadDataset(): Promise<GregobaseDataset> {
  if (!datasetPromise) {
    datasetPromise = fetch(datasetUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Could not load the chant dataset (HTTP ${response.status}).`)
        }
        return response.json() as Promise<GregobaseDataset>
      })
      .catch((error: unknown) => {
        datasetPromise = null
        throw error
      })
  }
  return datasetPromise
}

const indexCache = new WeakMap<
  GregobaseDataset,
  { sources: Map<number, ChantSource>; tags: Map<number, ChantTag> }
>()

function getIndex(dataset: GregobaseDataset) {
  let index = indexCache.get(dataset)
  if (!index) {
    index = {
      sources: new Map(dataset.sources.map((source) => [source.id, source])),
      tags: new Map(dataset.tags.map((tag) => [tag.id, tag])),
    }
    indexCache.set(dataset, index)
  }
  return index
}

export function getChantById(dataset: GregobaseDataset, id: number) {
  return dataset.chants.find((chant) => chant.id === id)
}

export function getSourceById(dataset: GregobaseDataset, id: number) {
  return getIndex(dataset).sources.get(id)
}

export function getTagById(dataset: GregobaseDataset, id: number) {
  return getIndex(dataset).tags.get(id)
}

export interface ResolvedChantSource {
  reference: ChantSourceReference
  source: ChantSource | null
}

export function resolveChantSources(
  dataset: GregobaseDataset,
  chant: Chant,
): ResolvedChantSource[] {
  const { sources } = getIndex(dataset)
  return chant.sources.map((reference) => ({
    reference,
    source: sources.get(reference.source_id) ?? null,
  }))
}

export interface ResolvedChantTag {
  id: number
  tag: string
  resolved: boolean
}

export function resolveChantTags(
  dataset: GregobaseDataset,
  chant: Chant,
): ResolvedChantTag[] {
  const { tags } = getIndex(dataset)
  return chant.tags.map((entry) => {
    if (typeof entry === 'number') {
      const tag = tags.get(entry)
      return {
        id: entry,
        tag: tag?.tag ?? `Tag #${entry}`,
        resolved: Boolean(tag),
      }
    }
    return { id: entry.id, tag: entry.tag, resolved: true }
  })
}

export type Repertoire = 'mass' | 'office' | 'other'

// GregoBase office_part codes grouped by where the chants are normally sung.
// Mass: Ordinary and Proper of the Mass, including sequences and Holy Week Improperia.
// Office: antiphons, hymns, psalms, canticles, and responsories of the Liturgy of the Hours.
// Anything else (null, empty, or an unrecognised code) is kept in "Other" so no record is dropped.
const MASS_OFFICE_PARTS = new Set([
  'in', 'gr', 'al', 'tr', 'of', 'co', 'ky', 'gl', 'cr', 'sa', 'ag', 'se', 'im', 'or', 'pr', 'va',
])
const OFFICE_OFFICE_PARTS = new Set(['an', 'hy', 'ps', 'ca', 're', 'rb'])

export function getRepertoire(officePart: string | null): Repertoire {
  if (!officePart) return 'other'
  if (MASS_OFFICE_PARTS.has(officePart)) return 'mass'
  if (OFFICE_OFFICE_PARTS.has(officePart)) return 'office'
  return 'other'
}

export function getChantsForRepertoire(chants: Chant[], repertoire: Repertoire) {
  return chants.filter((chant) => getRepertoire(chant.office_part) === repertoire)
}

export function getRepertoireCounts(chants: Chant[]) {
  const counts: Record<Repertoire, number> = { mass: 0, office: 0, other: 0 }
  for (const chant of chants) counts[getRepertoire(chant.office_part)]++
  return counts
}

const OFFICE_PART_LABELS: Record<string, string> = {
  in: 'Introitus',
  gr: 'Graduale',
  al: 'Alleluia',
  tr: 'Tractus',
  of: 'Offertorium',
  co: 'Communio',
  ky: 'Kyrie',
  gl: 'Gloria',
  cr: 'Credo',
  sa: 'Sanctus',
  ag: 'Agnus Dei',
  se: 'Sequentia',
  im: 'Improperia',
  or: 'Oratio',
  pr: 'Praefatio',
  va: 'Versus alleluiaticus',
  an: 'Antiphona',
  hy: 'Hymnus',
  ps: 'Psalmus',
  ca: 'Canticum',
  re: 'Responsorium',
  rb: 'Responsorium breve',
}

export function officePartLabel(code: string | null | undefined) {
  if (!code) return 'Unclassified'
  return OFFICE_PART_LABELS[code] ?? code
}

export function chantTitle(chant: Chant) {
  const incipit = chant.incipit.trim()
  return incipit || `Chant #${chant.id}`
}

export const STANDARD_MODES = ['1', '2', '3', '4', '5', '6', '7', '8']

export const UNCLASSIFIED = '__unclassified__'
export const OTHER_MODE = '__other__'
export const UNSPECIFIED_VERSION = '__unspecified__'

export type ChantSort = 'incipit' | 'mode' | 'id-asc' | 'id-desc'
export type ChantFilterKey = 'officePart' | 'mode' | 'version' | 'tag' | 'source'

export interface ChantFilters {
  officePart: string
  mode: string
  version: string
  tag: string
  source: string
}

export const EMPTY_FILTERS: ChantFilters = {
  officePart: '',
  mode: '',
  version: '',
  tag: '',
  source: '',
}

const searchTextCache = new WeakMap<Chant, string>()

export function chantSearchText(chant: Chant, tagNames: Map<number, string>) {
  let text = searchTextCache.get(chant)
  if (text === undefined) {
    const tagText = chant.tags
      .map((entry) =>
        typeof entry === 'number' ? tagNames.get(entry) ?? '' : entry.tag,
      )
      .join(' ')
    text = [
      chant.incipit,
      String(chant.id),
      chant.cantusid ?? '',
      chant.office_part ?? '',
      officePartLabel(chant.office_part),
      chant.version ?? '',
      chant.transcriber ?? '',
      ...chant.sources.map((source) => source.title),
      tagText,
    ]
      .join(' ')
      .toLowerCase()
    searchTextCache.set(chant, text)
  }
  return text
}

export function filterChants(
  chants: Chant[],
  query: string,
  filters: ChantFilters,
  tagNames: Map<number, string>,
) {
  const needle = query.trim().toLowerCase()

  return chants.filter((chant) => {
    if (needle && !chantSearchText(chant, tagNames).includes(needle)) {
      return false
    }

    if (filters.officePart) {
      if (filters.officePart === UNCLASSIFIED) {
        if (chant.office_part) return false
      } else if (chant.office_part !== filters.officePart) {
        return false
      }
    }

    if (filters.mode) {
      if (filters.mode === OTHER_MODE) {
        if (chant.mode && STANDARD_MODES.includes(chant.mode)) return false
      } else if (chant.mode !== filters.mode) {
        return false
      }
    }

    if (filters.version) {
      if (filters.version === UNSPECIFIED_VERSION) {
        if (chant.version) return false
      } else if (chant.version !== filters.version) {
        return false
      }
    }

    if (filters.tag) {
      const tagId = Number(filters.tag)
      if (
        !chant.tags.some(
          (entry) => (typeof entry === 'number' ? entry : entry.id) === tagId,
        )
      ) {
        return false
      }
    }

    if (filters.source) {
      const sourceId = Number(filters.source)
      if (!chant.sources.some((ref) => ref.source_id === sourceId)) {
        return false
      }
    }

    return true
  })
}

function modeRank(mode: string | null) {
  if (!mode) return STANDARD_MODES.length
  const index = STANDARD_MODES.indexOf(mode)
  return index === -1 ? STANDARD_MODES.length : index
}

export function sortChants(chants: Chant[], sort: ChantSort) {
  const sorted = [...chants]

  if (sort === 'id-asc') {
    sorted.sort((a, b) => a.id - b.id)
  } else if (sort === 'id-desc') {
    sorted.sort((a, b) => b.id - a.id)
  } else if (sort === 'mode') {
    sorted.sort(
      (a, b) =>
        modeRank(a.mode) - modeRank(b.mode) ||
        (a.mode ?? '').localeCompare(b.mode ?? '') ||
        a.incipit.localeCompare(b.incipit, undefined, { sensitivity: 'base' }),
    )
  } else {
    sorted.sort((a, b) =>
      a.incipit.localeCompare(b.incipit, undefined, { sensitivity: 'base' }),
    )
  }

  return sorted
}

export interface FilterOption {
  value: string
  label: string
  count: number
}

export interface FilterOptions {
  officePart: FilterOption[]
  mode: FilterOption[]
  version: FilterOption[]
  tag: FilterOption[]
  source: FilterOption[]
}

export function buildFilterOptions(
  chants: Chant[],
  tagNames: Map<number, string>,
): FilterOptions {
  const officeParts = new Map<string, number>()
  const modes = new Map<string, number>()
  const versions = new Map<string, number>()
  const tags = new Map<number, number>()
  const sources = new Map<number, { label: string; count: number }>()
  let unclassified = 0
  let otherMode = 0
  let unspecifiedVersion = 0

  for (const chant of chants) {
    if (chant.office_part) {
      officeParts.set(
        chant.office_part,
        (officeParts.get(chant.office_part) ?? 0) + 1,
      )
    } else {
      unclassified++
    }

    if (chant.mode && STANDARD_MODES.includes(chant.mode)) {
      modes.set(chant.mode, (modes.get(chant.mode) ?? 0) + 1)
    } else {
      otherMode++
    }

    if (chant.version) {
      versions.set(chant.version, (versions.get(chant.version) ?? 0) + 1)
    } else {
      unspecifiedVersion++
    }

    const seenTags = new Set<number>()
    for (const entry of chant.tags) {
      const id = typeof entry === 'number' ? entry : entry.id
      if (seenTags.has(id)) continue
      seenTags.add(id)
      tags.set(id, (tags.get(id) ?? 0) + 1)
    }

    const seenSources = new Set<number>()
    for (const ref of chant.sources) {
      if (seenSources.has(ref.source_id)) continue
      seenSources.add(ref.source_id)
      const existing = sources.get(ref.source_id)
      if (existing) {
        existing.count++
      } else {
        sources.set(ref.source_id, {
          label: `${ref.title} (${ref.year})`,
          count: 1,
        })
      }
    }
  }

  const officePart: FilterOption[] = [...officeParts.entries()]
    .map(([code, count]) => ({
      value: code,
      label: officePartLabel(code),
      count,
    }))
    .sort((a, b) => a.label.localeCompare(b.label))
  if (unclassified) {
    officePart.push({ value: UNCLASSIFIED, label: 'Unclassified', count: unclassified })
  }

  const mode: FilterOption[] = STANDARD_MODES.filter((value) => modes.has(value)).map(
    (value) => ({
      value,
      label: `Mode ${formatMode(value)}`,
      count: modes.get(value) ?? 0,
    }),
  )
  if (otherMode) {
    mode.push({ value: OTHER_MODE, label: 'Unspecified / other', count: otherMode })
  }

  const version: FilterOption[] = [...versions.entries()]
    .map(([value, count]) => ({ value, label: value, count }))
    .sort((a, b) =>
      a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }),
    )
  if (unspecifiedVersion) {
    version.push({
      value: UNSPECIFIED_VERSION,
      label: 'Unspecified',
      count: unspecifiedVersion,
    })
  }

  const tag: FilterOption[] = [...tags.entries()]
    .map(([id, count]) => ({
      value: String(id),
      label: tagNames.get(id) ?? `Tag #${id}`,
      count,
    }))
    .sort((a, b) => a.label.localeCompare(b.label))

  const source: FilterOption[] = [...sources.entries()]
    .map(([id, { label, count }]) => ({
      value: String(id),
      label,
      count,
    }))
    .sort((a, b) => a.label.localeCompare(b.label))

  return { officePart, mode, version, tag, source }
}

export function getModeCounts(chants: Chant[]) {
  const counts = new Map<string, number>()
  for (const chant of chants) {
    const key =
      chant.mode && STANDARD_MODES.includes(chant.mode) ? chant.mode : OTHER_MODE
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  return {
    standard: STANDARD_MODES.filter((mode) => counts.has(mode)).map((mode) => ({
      mode,
      count: counts.get(mode) ?? 0,
    })),
    other: counts.get(OTHER_MODE) ?? 0,
  }
}

const orderedCache = new WeakMap<GregobaseDataset, Chant[]>()

export function getChantsById(dataset: GregobaseDataset) {
  let ordered = orderedCache.get(dataset)
  if (!ordered) {
    ordered = [...dataset.chants].sort((a, b) => a.id - b.id)
    orderedCache.set(dataset, ordered)
  }
  return ordered
}

export function getAdjacentChants(dataset: GregobaseDataset, chant: Chant) {
  const ordered = getChantsById(dataset)
  const index = ordered.findIndex((item) => item.id === chant.id)

  return {
    previous: index > 0 ? ordered[index - 1] : null,
    next: index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null,
  }
}
