import { Link } from 'react-router'
import { useI18n } from '../../i18n/useI18n'
import { NAV_ITEMS } from '../../lib/navigation'
import PageContainer from '../ui/PageContainer'

export default function AppFooter() {
  const { t } = useI18n()

  return (
    <footer className="bg-charcoal text-neutral-300">
      <PageContainer className="grid gap-10 py-12 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          <p className="font-serif text-2xl text-white">{t('app.title')}</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-400">
            {t('footer.description')}
          </p>
        </div>
        <nav aria-label={t('nav.footer')}>
          <p className="text-xs uppercase tracking-widest text-neutral-500">
            {t('nav.navigate')}
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="transition-colors hover:text-white"
                >
                  {t(item.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageContainer>
      <div className="border-t border-white/10">
        <PageContainer className="flex flex-col gap-1 py-4 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
          <p>{t('footer.sourceData')}</p>
        </PageContainer>
      </div>
    </footer>
  )
}
