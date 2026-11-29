import { useMemo, useState } from 'react'
import {
  EMPTY_FILTERS,
  filterChants,
  sortChants,
  type ChantFilters,
  type ChantFilterKey,
  type ChantSort,
} from '../services/chantService'
import type { Chant } from '../types/gregobase'

export function useChantBrowser(
  chants: Chant[],
  tagNames: Map<number, string>,
  initialQuery = '',
) {
  const [query, setQueryState] = useState(initialQuery)
  const [filters, setFiltersState] = useState<ChantFilters>(EMPTY_FILTERS)
  const [sort, setSort] = useState<ChantSort>('incipit')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)

  const filtered = useMemo(
    () => filterChants(chants, query, filters, tagNames),
    [chants, query, filters, tagNames],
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

  const setQuery = (value: string) => {
    setQueryState(value)
    setPage(1)
  }

  const setFilter = (key: ChantFilterKey, value: string) => {
    setFiltersState((previous) => ({ ...previous, [key]: value }))
    setPage(1)
  }

  const clearAll = () => {
    setQueryState('')
    setFiltersState(EMPTY_FILTERS)
    setPage(1)
  }

  const changePageSize = (value: number) => {
    setPageSize(value)
    setPage(1)
  }

  return {
    query,
    setQuery,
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
