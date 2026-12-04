import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import LanguageSwitcher from './LanguageSwitcher';
import { MenuIcon } from '../icons';
import { NAV_ITEMS } from './nav';
import { EASE } from '../motion';

/** Assinatura: "Instituição" pequeno em cima, "Ana Prado" embaixo */
export function Wordmark({ light = false }: { light?: boolean }) {
  const { t } = useTranslation();
  return (
    <span className="flex flex-col leading-none">
      <span className={`text-[0.78rem] font-bold ${light ? 'text-white/80' : 'text-terracotta-dark'}`}>{t('brand.kicker')}</span>
      <span
        className={`mt-0.5 whitespace-nowrap font-display text-[1.3rem] font-bold sm:text-[1.5rem] ${light ? 'text-white' : 'text-forest'}`}
        style={{ fontVariationSettings: "'SOFT' 100, 'opsz' 36" }}
      >
        {t('brand.name')}
      </span>
    </span>
  );
}

/**
 * Header: some suavemente no topo e vira uma barra creme ao rolar.
 * Telas grandes: assinatura · menu (a página atual fica numa "pílula" pêssego) · idiomas.
 * Celular: assinatura · idiomas · botão redondo que abre o menu.
 */
export default function Header({ overlay = false }: { overlay?: boolean }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));

  // Fecha o menu ao trocar de página
  useEffect(() => setOpen(false), [location.pathname]);

  // Esc fecha; a página por trás não rola com o menu aberto
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  const solid = scrolled && !open;

  return (
    <header className={`${overlay ? 'fixed' : 'sticky'} inset-x-0 top-0 z-50 px-2 pt-2 sm:px-4 sm:pt-3`}>
      <a
        href="#conteudo"
        className="absolute left-3 top-3 z-[80] -translate-y-24 rounded-full bg-sage-dark px-5 py-2 font-bold text-white focus:translate-y-0"
      >
        {t('a11y.skipToContent')}
      </a>

      <div
        className={`relative z-[56] mx-auto max-w-6xl rounded-full transition-[background-color,box-shadow] duration-500 ${
          solid ? 'bg-white/90 shadow-[0_14px_34px_-22px_rgb(110_80_50/0.55)] backdrop-blur-md' : ''
        }`}
      >
        <div className="flex h-[66px] items-center justify-between gap-3 pl-3 pr-2 sm:h-[72px] sm:pl-4 sm:pr-3">
          <Link to="/inicio" aria-label={t('a11y.home')} className="group flex items-center gap-3 rounded-full">
            <img
              src="/logo-192.jpg"
              alt=""
              width={48}
              height={48}
              className="h-12 w-12 rounded-full object-cover ring-2 ring-gold transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105 max-[380px]:hidden"
            />
            <Wordmark />
          </Link>

          <nav aria-label={t('a11y.mainNav')} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} className="relative block rounded-full px-4 py-2 text-[1rem] font-bold">
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId="nav-pill"
                            className="absolute inset-0 rounded-full bg-peach"
                            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                          />
                        )}
                        <span className={`relative ${isActive ? 'text-terracotta-dark' : 'text-ink-soft transition-colors hover:text-forest'}`}>{t(item.key)}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
              <li aria-hidden="true" className="mx-1 h-6 w-px bg-line" />
              <li>
                <LanguageSwitcher variant="compact" />
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              ref={buttonRef}
              type="button"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-forest shadow-[0_6px_16px_-10px_rgb(110_80_50/0.6)] transition-colors hover:bg-peach-light"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
              onClick={() => setOpen((o) => !o)}
            >
              <MenuIcon open={open} size={26} />
            </button>
          </div>
        </div>
      </div>

      {/* Menu do celular: tela cheia, links grandes e macios */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-mobile"
            aria-label={t('a11y.mainNav')}
            className="fixed inset-0 z-[55] flex flex-col overflow-y-auto bg-cream px-5 pb-10 pt-28 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.35 } }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
          >
            <motion.ul
              className="flex flex-col gap-2"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } } }}
            >
              {NAV_ITEMS.map((item) => (
                <motion.li key={item.to} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `block rounded-[22px] px-6 py-4 font-display text-[1.9rem] font-bold leading-tight ${
                        isActive ? 'bg-peach text-terracotta-dark' : 'bg-white text-forest'
                      }`
                    }
                  >
                    {t(item.key)}
                  </NavLink>
                </motion.li>
              ))}
            </motion.ul>
            <motion.div className="mt-8" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.35, duration: 0.5 } }}>
              <LanguageSwitcher />
            </motion.div>
            <motion.p
              className="hand mt-auto pt-8 text-center text-2xl text-terracotta"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.45 } }}
            >
              {t('footer.memory')}
            </motion.p>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
