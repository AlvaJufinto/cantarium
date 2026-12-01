import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  filterChants,
  sortChants,
  type ChantFilters,
  type ChantFilterKey,
  type ChantSort,
} from '../services/chantService'
import type { Chant } from '../types/gregobase'

const FILTER_KEYS: ChantFilterKey[] = [
  'officePart',
  'mode',
  'version',
  'tag',
  'source',
]

export function useChantBrowser(
  chants: Chant[],
  tagNames: Map<number, string>,
) {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = searchParams.get('q') ?? ''
  // The input shows what is typed, but the list only re-filters on submit so
  // the 9k-row dataset is not scanned on every keystroke.
  // The draft remembers which URL it was typed against, so the typed text
  // holds until the route catches up and external URL changes win again.
  const [draftQuery, setDraftQuery] = useState<{
    base: string
    value: string
  } | null>(null)
  const inputQuery =
    draftQuery && draftQuery.base === urlQuery ? draftQuery.value : urlQuery
  const [sort, setSort] = useState<ChantSort>('incipit')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)

  // Filters live in the route so a reloaded or shared URL restores them.
  const filters = useMemo<ChantFilters>(
    () => ({
      officePart: searchParams.get('officePart') ?? '',
      mode: searchParams.get('mode') ?? '',
      version: searchParams.get('version') ?? '',
      tag: searchParams.get('tag') ?? '',
      source: searchParams.get('source') ?? '',
    }),
    [searchParams],
  )

  const filtered = useMemo(
    () => filterChants(chants, urlQuery, filters, tagNames),
    [chants, urlQuery, filters, tagNames],
  )
  const sorted = useMemo(() => sortChants(filtered, sort), [filtered, sort])

  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageChants = useMemo(
    () =>
      sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [sorted, currentPage, pageSize],
  )

  const submitQuery = (value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value) next.set('q', value)
        else next.delete('q')
        return next
      },
      { replace: true },
    )
    setPage(1)
  }

  const setQuery = (value: string) => {
    setDraftQuery({ base: urlQuery, value })
    setPage(1)
    // Clearing is a single deliberate action, so drop the route copy too.
    if (!value) submitQuery('')
  }

  const setFilter = (key: ChantFilterKey, value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
    setPage(1)
  }

  const clearAll = () => {
    setDraftQuery(null)
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        next.delete('q')
        for (const key of FILTER_KEYS) next.delete(key)
        return next
      },
      { replace: true },
    )
    setPage(1)
  }

  const changePageSize = (value: number) => {
    setPageSize(value)
    setPage(1)
  }

  return {
    query: inputQuery,
    setQuery,
    submitQuery,
    filters,
    setFilter,
    clearAll,
    sort,
    setSort,
    page: currentPage,
    setPage,
    pageSize,
    setPageSize: changePageSize,
    total,
    totalPages,
    chants: pageChants,
  }
}
