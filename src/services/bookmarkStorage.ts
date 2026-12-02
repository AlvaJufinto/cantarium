import type { Bookmark } from '../types/bookmark'

const STORAGE_KEY = 'cantarium:bookmarks'

const listeners = new Set<() => void>()

function isBookmark(value: unknown): value is Bookmark {
  if (typeof value !== 'object' || value === null) return false
  const { chantId, createdAt } = value as Record<string, unknown>
  return typeof chantId === 'string' && typeof createdAt === 'string'
}

function loadBookmarks(): Bookmark[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []

    const seen = new Set<string>()
    return parsed
      .filter(isBookmark)
      .filter((bookmark) => {
        if (seen.has(bookmark.chantId)) return false
        seen.add(bookmark.chantId)
        return true
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  } catch {
    return []
  }
}

let bookmarks = loadBookmarks()

function updateBookmarks(next: Bookmark[]) {
  bookmarks = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks))
  } catch {
    // Storage may be unavailable; keep the bookmarks in memory for this session.
  }
  listeners.forEach((listener) => listener())
}

export function subscribeToBookmarks(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getBookmarks() {
  return bookmarks
}

export function addBookmark(chantId: string) {
  if (bookmarks.some((bookmark) => bookmark.chantId === chantId)) return
  updateBookmarks([
    { chantId, createdAt: new Date().toISOString() },
    ...bookmarks,
  ])
}

export function removeBookmark(chantId: string) {
  if (!bookmarks.some((bookmark) => bookmark.chantId === chantId)) return
  updateBookmarks(bookmarks.filter((bookmark) => bookmark.chantId !== chantId))
}
