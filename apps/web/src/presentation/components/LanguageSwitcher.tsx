import { useTranslation } from 'react-i18next';
import { LANGS } from '@iap/shared';
import { useLang } from '../hooks/useContent';
import { Glass } from '../glass/Glass';

/**
 * Seletor PT / ES / EN — sempre visível (também no celular).
 * Um "knob" de vidro fosco desliza até o idioma escolhido, com efeito de mola.
 */
export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const current = useLang();
  const index = LANGS.indexOf(current);

  return (
    <Glass variant="clear" role="group" aria-label={t('a11y.language')} className="relative flex rounded-full p-1">
      <span
        aria-hidden="true"
        className="glass glass-frost pointer-events-none absolute top-1 bottom-1 left-1 w-10 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.3,1.6,0.5,1)]"
        style={{ transform: `translateX(${index * 2.5}rem)` }}
      />
      {LANGS.map((lng) => {
        const active = lng === current;
        return (
          <button
            key={lng}
            type="button"
            lang={lng}
            aria-pressed={active}
            aria-label={t(`languages.${lng}`)}
            title={t(`languages.${lng}`)}
            onClick={() => i18n.changeLanguage(lng)}
            className={`relative z-10 min-h-10 w-10 rounded-full text-sm font-bold uppercase tracking-wide transition-colors ${
              active ? 'text-sage-dark' : 'text-ink-soft hover:text-sage-dark'
            }`}
          >
            {lng}
          </button>
        );
      })}
    </Glass>
  );
}
