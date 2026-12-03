import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';
import { CloseIcon, MenuIcon } from './Icons';
import { NAV_ITEMS } from './nav';
import { Glass } from '../glass/Glass';

/**
 * Header de todas as páginas: barra de vidro flutuante.
 * Telas grandes: menu à esquerda · logo + nome no centro · idiomas à direita.
 * Celular/tablet: botão de menu à esquerda · logo no centro · idiomas à direita.
 */
export default function Header() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Fecha o menu ao trocar de página
  useEffect(() => setOpen(false), [location.pathname]);

  // Fecha com a tecla Esc e devolve o foco ao botão
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block whitespace-nowrap rounded-full px-3.5 py-2 font-bold transition-colors ${
      isActive ? 'glass glass-frost text-sage-dark' : 'text-ink hover:bg-white/50'
    }`;

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-4 sm:pt-3">
      <a
        href="#conteudo"
        className="absolute left-3 top-3 z-50 -translate-y-24 rounded-full bg-sage px-4 py-2 font-bold text-white focus:translate-y-0"
      >
        {t('a11y.skipToContent')}
      </a>

      <Glass variant="bar" className="mx-auto max-w-7xl rounded-[28px]">
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 px-2 py-1.5 sm:px-4 xl:grid-cols-[1fr_auto_1fr]">
          {/* Esquerda: menu */}
          <div className="flex items-center">
            <button
              ref={buttonRef}
              type="button"
              className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full text-sage-dark hover:bg-white/50 xl:hidden"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <CloseIcon width={28} height={28} /> : <MenuIcon width={28} height={28} />}
            </button>
            <nav aria-label={t('a11y.mainNav')} className="hidden xl:block">
              <ul className="flex items-center gap-1">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <NavLink to={item.to} className={linkClass}>
                      {t(item.key)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Centro: logo + nome */}
          <Link to="/inicio" aria-label={t('a11y.home')} className="mx-auto flex min-w-0 items-center gap-2 rounded-2xl px-1 py-1 sm:gap-3">
            <img
              src="/logo-192.jpg"
              alt=""
              width={56}
              height={56}
              className="h-11 w-11 shrink-0 rounded-full border-2 border-white/80 object-cover shadow-md sm:h-14 sm:w-14"
            />
            <span className="font-serif text-lg font-semibold leading-tight text-sage-dark sm:text-2xl">{t('siteName')}</span>
          </Link>

          {/* Direita: idiomas */}
          <div className="flex justify-end">
            <LanguageSwitcher />
          </div>
        </div>

        {/* Menu do celular */}
        <nav id="menu-mobile" aria-label={t('a11y.mainNav')} className={`${open ? 'block' : 'hidden'} xl:hidden`}>
          <ul className="mx-auto flex max-w-md flex-col gap-1 px-3 pb-4 pt-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `block rounded-2xl px-5 py-3 text-xl font-bold ${isActive ? 'glass glass-tinted' : 'text-sage-dark hover:bg-white/50'}`
                  }
                >
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </Glass>
    </header>
  );
}
