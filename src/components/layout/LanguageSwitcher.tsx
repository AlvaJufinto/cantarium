import { useI18n } from '../../i18n/useI18n'
import { LANGUAGES, type Language } from '../../i18n'

const LABELS: Record<Language, string> = { id: 'ID', en: 'EN' }

export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className="flex items-center gap-2 text-sm"
    >
      {LANGUAGES.map((code, index) => (
        <span key={code} className="flex items-center gap-2">
          {index > 0 && (
            <span aria-hidden className="text-line">
              |
            </span>
          )}
          <button
            type="button"
            onClick={() => setLanguage(code)}
            aria-pressed={language === code}
            className={`transition-colors ${
              language === code
                ? 'font-semibold text-burgundy'
                : 'text-ink-secondary hover:text-burgundy'
            }`}
          >
            {LABELS[code]}
          </button>
        </span>
      ))}
    </div>
  )
}
