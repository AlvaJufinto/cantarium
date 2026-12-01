import RepertoirePage from '../components/catalogue/RepertoirePage'
import { useI18n } from '../i18n/useI18n'

export default function OtherChants() {
  const { t } = useI18n()

  return (
    <RepertoirePage
      repertoire="other"
      eyebrow={t('repertoire.eyebrow')}
      title={t('repertoire.other.title')}
      description={t('repertoire.other.description')}
      searchPlaceholder={t('repertoire.other.searchPlaceholder')}
    />
  )
}
