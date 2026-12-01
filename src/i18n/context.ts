import { createContext } from 'react'
import type { Language, TranslationKey } from './index'

export type Translate = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string

export type I18nContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  t: Translate
}

export const I18nContext = createContext<I18nContextValue | null>(null)
