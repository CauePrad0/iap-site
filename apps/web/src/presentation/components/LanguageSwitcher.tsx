import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { LANGS } from '@iap/shared';
import { useLang } from '../hooks/useContent';

/**
 * Seletor PT / ES / EN — sempre visível (também no celular).
 * Uma bolinha verde desliza até o idioma escolhido.
 */
export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const current = useLang();

  return (
    <div role="group" aria-label={t('a11y.language')} className="flex rounded-full bg-white p-1 shadow-[0_6px_16px_-10px_rgb(110_80_50/0.6)]">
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
            className={`relative min-h-10 w-10 rounded-full text-[0.82rem] font-extrabold uppercase transition-colors duration-300 ${
              active ? 'text-white' : 'text-ink-soft hover:text-forest'
            }`}
          >
            {active && (
              <motion.span
                layoutId="lang-pill"
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-sage-dark"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative">{lng}</span>
          </button>
        );
      })}
    </div>
  );
}
