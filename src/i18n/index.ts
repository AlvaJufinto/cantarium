import { en, type TranslationDictionary } from './translations/en'
import { id } from './translations/id'

export const LANGUAGES = ['id', 'en'] as const

export type Language = (typeof LANGUAGES)[number]

type Leaves<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : Leaves<T[K], `${Prefix}${K}.`>
}[keyof T & string]

export type TranslationKey = Leaves<TranslationDictionary>

export const DEFAULT_LANGUAGE: Language = 'id'

export const LANGUAGE_STORAGE_KEY = 'cantarium.language'

const DICTIONARIES: Record<Language, TranslationDictionary> = { id, en }

export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.includes(value as Language)
}

function lookup(dictionary: TranslationDictionary, key: string): string | undefined {
  let node: unknown = dictionary
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[part]
  }
  return typeof node === 'string' ? node : undefined
}

export function translate(
  language: Language,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  const template =
    lookup(DICTIONARIES[language], key) ?? lookup(en, key) ?? key
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}
