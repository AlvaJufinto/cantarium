import { useSyncExternalStore } from 'react'
import {
  addBookmark,
  getBookmarks,
  removeBookmark,
  subscribeToBookmarks,
} from '../services/bookmarkStorage'

export function useBookmarks() {
  const bookmarks = useSyncExternalStore(
    subscribeToBookmarks,
    getBookmarks,
    getBookmarks,
  )

  return {
    bookmarks,
    addBookmark,
    removeBookmark,
    isBookmarked: (chantId: string) =>
      bookmarks.some((bookmark) => bookmark.chantId === chantId),
  }
}
