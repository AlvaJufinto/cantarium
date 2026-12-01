import RepertoirePage from '../components/catalogue/RepertoirePage'
import { useI18n } from '../i18n/useI18n'

export default function DivineOffice() {
  const { t } = useI18n()

  return (
    <RepertoirePage
      repertoire="office"
      eyebrow={t('repertoire.eyebrow')}
      title={t('repertoire.office.title')}
      description={t('repertoire.office.description')}
      searchPlaceholder={t('repertoire.office.searchPlaceholder')}
    />
  )
}
