import RepertoirePage from '../components/catalogue/RepertoirePage'
import { useI18n } from '../i18n/useI18n'

export default function MassChants() {
  const { t } = useI18n()

  return (
    <RepertoirePage
      repertoire="mass"
      eyebrow={t('repertoire.eyebrow')}
      title={t('repertoire.mass.title')}
      description={t('repertoire.mass.description')}
      searchPlaceholder={t('repertoire.mass.searchPlaceholder')}
    />
  )
}
