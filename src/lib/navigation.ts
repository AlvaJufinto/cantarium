import type { TranslationKey } from '../i18n'

export const NAV_ITEMS: { to: string; labelKey: TranslationKey; end?: boolean }[] =
  [
    { to: '/', labelKey: 'nav.home', end: true },
    { to: '/mass-chants', labelKey: 'nav.mass' },
    { to: '/divine-office', labelKey: 'nav.office' },
    { to: '/other-chants', labelKey: 'nav.other' },
    { to: '/bookmarks', labelKey: 'nav.bookmarks' },
    { to: '/about', labelKey: 'nav.about' },
  ]
