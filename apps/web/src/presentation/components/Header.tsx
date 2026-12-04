import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import LanguageSwitcher from './LanguageSwitcher';
import { MenuIcon } from '../icons';
import { NAV_ITEMS } from './nav';
import { EASE } from '../motion';

/** Assinatura: "Instituição" pequeno em cima, "Ana Prado" grande embaixo */
export function Wordmark({ light = false }: { light?: boolean }) {
  const { t } = useTranslation();
  return (
    <span className="flex flex-col leading-none">
      <span className={`text-[0.62rem] font-semibold uppercase tracking-[0.28em] ${light ? 'text-paper/75' : 'text-ink-soft'}`}>{t('brand.kicker')}</span>
      <span className="mt-1 font-display text-[1.45rem] font-medium italic tracking-tight" style={{ fontVariationSettings: "'SOFT' 100, 'WONK' 1" }}>
        {t('brand.name')}
      </span>
    </span>
  );
}

/**
 * Header: transparente no topo e "papel" depois de rolar.
 * Telas grandes: assinatura · menu com sublinhado que desliza · idiomas.
 * Celular: assinatura · idiomas · botão que abre o menu em tela cheia.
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

  const solid = scrolled || open;

  return (
    <header className={`${overlay ? 'fixed' : 'sticky'} inset-x-0 top-0 z-50`}>
      <a
        href="#conteudo"
        className="absolute left-3 top-3 z-[80] -translate-y-24 rounded-xl bg-ink px-4 py-2 font-semibold text-paper focus:translate-y-0"
      >
        {t('a11y.skipToContent')}
      </a>

      <div
        className={`relative z-[56] transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          solid && !open ? 'bg-paper/95 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md' : ''
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-8">
          <Link to="/inicio" aria-label={t('a11y.home')} className="group flex items-center gap-3 rounded-xl text-ink">
            <img
              src="/logo-192.jpg"
              alt=""
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-cover max-[380px]:hidden ring-1 ring-ink/15 transition-transform duration-500 group-hover:rotate-[-8deg]"
            />
            <Wordmark />
          </Link>

          <nav aria-label={t('a11y.mainNav')} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} className="relative block px-3.5 py-2 text-[0.98rem] font-medium text-ink">
                    {({ isActive }) => (
                      <>
                        <span className={isActive ? 'text-ink' : 'text-ink-soft transition-colors hover:text-ink'}>{t(item.key)}</span>
                        {isActive && (
                          <motion.span
                            layoutId="nav-underline"
                            className="absolute inset-x-3.5 -bottom-0.5 h-[2px] rounded-full bg-mango"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <button
              ref={buttonRef}
              type="button"
              className="inline-flex h-12 w-12 items-center justify-center rounded-xl text-ink ring-1 ring-ink/15 transition-colors hover:bg-ink/5 lg:hidden"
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

      {/* Menu do celular: tela cheia, links grandes que entram em sequência */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-mobile"
            aria-label={t('a11y.mainNav')}
            className="fixed inset-0 z-[55] flex flex-col bg-paper px-6 pb-10 pt-28 lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)', transition: { duration: 0.6, ease: EASE } }}
            exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.4, ease: EASE } }}
          >
            <motion.ul
              className="flex flex-col"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}
            >
              {NAV_ITEMS.map((item, i) => (
                <motion.li
                  key={item.to}
                  className="overflow-hidden border-b border-line"
                  variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
                >
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-baseline gap-4 py-4 font-display text-[2.3rem] leading-none tracking-tight ${isActive ? 'italic text-sage-dark' : 'text-ink'}`
                    }
                  >
                    <span className="font-sans text-sm font-semibold tabular-nums text-mango-dark">0{i + 1}</span>
                    {t(item.key)}
                  </NavLink>
                </motion.li>
              ))}
            </motion.ul>
            <motion.p
              className="mt-auto text-ink-soft"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.5 } }}
            >
              {t('cover.tagline')}
            </motion.p>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
