import { Link } from 'react-router'
import PageContainer from '../components/ui/PageContainer'
import { useI18n } from '../i18n/useI18n'

export default function NotFound() {
  const { t } = useI18n()

  return (
    <PageContainer className="py-20">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs uppercase tracking-widest text-burgundy">
          {t('notFound.eyebrow')}
        </p>
        <h1 className="mt-3 font-serif text-4xl text-charcoal">404</h1>
        <p className="mt-4 text-ink-secondary">{t('notFound.description')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="bg-burgundy px-5 py-2.5 text-sm text-white transition-colors hover:bg-burgundy-dark"
          >
            {t('common.backToHome')}
          </Link>
          <Link
            to="/mass-chants"
            className="border border-line bg-white px-5 py-2.5 text-sm transition-colors hover:border-burgundy hover:text-burgundy"
          >
            {t('common.browseChants')}
          </Link>
        </div>
      </div>
    </PageContainer>
  )
}
