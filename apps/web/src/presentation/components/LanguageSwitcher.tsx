import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { LANGS } from '@iap/shared';
import { useLang } from '../hooks/useContent';

/**
 * Seletor PT / ES / EN — sempre visível (também no celular).
 * Uma etiqueta escura desliza até o idioma escolhido.
 */
export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const current = useLang();

  return (
    <div role="group" aria-label={t('a11y.language')} className="flex rounded-xl p-1 ring-1 ring-ink/15">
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
            className={`relative min-h-10 w-10 rounded-lg text-[0.8rem] font-semibold uppercase tracking-wider transition-colors duration-300 ${
              active ? 'text-paper' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId="lang-pill"
                aria-hidden="true"
                className="absolute inset-0 rounded-lg bg-ink"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{lng}</span>
          </button>
        );
      })}
    </div>
  );
}
