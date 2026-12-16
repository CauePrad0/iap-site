import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { LANGS } from '@iap/shared/constants';
import type { Lang } from '../../domain/types';
import { useLang } from '../hooks/useContent';
import { CheckIcon, GlobeIcon } from '../icons';

/**
 * Seletor de idioma, que mora dentro do menu:
 *  - "menu": no menu do celular, três botões grandes com o nome do idioma;
 *  - "compact": no fim do menu do computador, um globinho que abre a lista.
 */
export default function LanguageSwitcher({ variant = 'menu' }: { variant?: 'menu' | 'compact' }) {
  return variant === 'compact' ? <CompactSwitcher /> : <MenuSwitcher />;
}

function MenuSwitcher() {
  const { t, i18n } = useTranslation();
  const current = useLang();
  return (
    <div role="group" aria-label={t('a11y.language')}>
      <p className="mb-2 flex items-center gap-2 font-bold text-ink-soft">
        <GlobeIcon size={20} />
        {t('a11y.language')}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {LANGS.map((lng) => {
          const active = lng === current;
          return (
            <button
              key={lng}
              type="button"
              lang={lng}
              aria-pressed={active}
              onClick={() => i18n.changeLanguage(lng)}
              className={`min-h-12 rounded-full px-2 text-[0.95rem] font-bold transition-colors ${
                active ? 'bg-sage-dark text-white' : 'bg-white text-forest hover:bg-peach-light'
              }`}
            >
              {t(`languages.${lng}`)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CompactSwitcher() {
  const { t, i18n } = useTranslation();
  const current = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  // Fecha ao clicar fora ou com Esc
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (lng: Lang) => {
    i18n.changeLanguage(lng);
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${t('a11y.language')}: ${t(`languages.${current}`)}`}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-10 items-center gap-1.5 rounded-full px-3 py-2 font-bold text-ink-soft transition-colors hover:bg-peach-light hover:text-forest"
      >
        <GlobeIcon size={20} />
        <span className="text-[0.9rem] uppercase">{current}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="group"
            aria-label={t('a11y.language')}
            className="absolute right-0 top-[calc(100%+0.5rem)] z-[60] w-48 rounded-[22px] bg-white p-2 shadow-[0_20px_40px_-20px_rgb(110_80_50/0.55)]"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            style={{ originX: 1, originY: 0 }}
          >
            {LANGS.map((lng) => {
              const active = lng === current;
              return (
                <li key={lng}>
                  <button
                    type="button"
                    lang={lng}
                    aria-pressed={active}
                    onClick={() => choose(lng)}
                    className={`flex w-full items-center justify-between rounded-full px-4 py-2.5 text-left font-bold transition-colors ${
                      active ? 'bg-peach text-terracotta-dark' : 'text-forest hover:bg-peach-light'
                    }`}
                  >
                    {t(`languages.${lng}`)}
                    {active && <CheckIcon size={18} />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
