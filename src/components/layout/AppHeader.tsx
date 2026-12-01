import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useI18n } from '../../i18n/useI18n'
import PageContainer from '../ui/PageContainer'
import SearchBar from '../ui/SearchBar'
import LanguageSwitcher from './LanguageSwitcher'
import Navigation from './Navigation'

export default function AppHeader() {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const submitSearch = (value: string) => {
    const trimmed = value.trim()
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search')
  }

  return (
    <header className="border-t-4 border-gold bg-offwhite">
      <PageContainer className="flex flex-wrap items-center justify-between gap-4 py-5">
        <Link to="/" className="group">
          <span className="block font-serif text-2xl leading-none text-charcoal transition-colors group-hover:text-burgundy sm:text-3xl">
            {t('app.title')}
          </span>
          <span className="mt-2 block text-xs uppercase tracking-widest text-ink-muted">
            {t('app.subtitle')}
          </span>
        </Link>
        <div className="flex items-center gap-6">
          <SearchBar
            className="hidden w-64 md:flex"
            value={query}
            onChange={setQuery}
            onSubmit={submitSearch}
            placeholder={t('header.searchPlaceholder')}
          />
          <LanguageSwitcher />
        </div>
      </PageContainer>
      <Navigation />
    </header>
  )
}
