import { useI18n } from '../../i18n/useI18n'
import PageContainer from './PageContainer'

export function LoadingState() {
  const { t } = useI18n()

  return (
    <PageContainer className="py-24">
      <p className="animate-pulse text-center text-xs uppercase tracking-widest text-ink-muted">
        {t('dataset.loading')}
      </p>
    </PageContainer>
  )
}

export function ErrorState() {
  const { t } = useI18n()

  return (
    <PageContainer className="py-24">
      <div className="mx-auto max-w-lg border border-line bg-white p-8 text-center">
        <p className="font-serif text-xl text-charcoal">
          {t('dataset.errorTitle')}
        </p>
        <p className="mt-4 text-xs text-ink-muted">{t('dataset.reload')}</p>
      </div>
    </PageContainer>
  )
}
