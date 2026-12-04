import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { site } from '../../config/site';
import { FacebookIcon, InstagramIcon, MailIcon, WhatsappIcon, YoutubeIcon, ArrowIcon } from '../icons';
import { NAV_ITEMS } from './nav';
import Grainient from '../effects/Grainient';
import { Wordmark } from './Header';

/** Rodapé escuro sobre o gradiente animado "noite", com a assinatura gigante */
export default function Footer() {
  const { t } = useTranslation();
  const socials = [
    { href: site.social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: site.social.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: site.social.youtube, label: 'YouTube', Icon: YoutubeIcon },
    { href: site.social.whatsapp ? `https://wa.me/${site.social.whatsapp}` : '', label: 'WhatsApp', Icon: WhatsappIcon },
  ].filter((s) => s.href);

  return (
    <footer className="relative mt-24 overflow-hidden bg-forest text-paper">
      <Grainient palette="noite" speed={0.6} className="absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-8 sm:pt-24">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark light />
            <p className="mt-5 max-w-sm text-paper/75">{t('footer.memory')}</p>
          </div>

          <nav aria-label={t('nav.menu')}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t('nav.menu')}</p>
            <ul className="mt-4 space-y-2">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-lg text-paper transition-colors hover:text-gold">
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t('footer.contact')}</p>
            <motion.a
              href={`mailto:${site.contactEmail}`}
              initial="rest"
              whileHover="hover"
              whileFocus="hover"
              className="mt-4 inline-flex items-center gap-2 break-all text-lg text-paper"
            >
              <MailIcon size={20} />
              {site.contactEmail}
            </motion.a>
            <p className="mt-2 text-paper/70">{site.location}</p>
            {socials.length > 0 && (
              <ul className="mt-5 flex gap-2" aria-label={t('footer.followUs')}>
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <motion.a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial="rest"
                      whileHover="hover"
                      whileFocus="hover"
                      className="inline-flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-paper/25 transition-colors hover:bg-paper hover:text-ink"
                    >
                      <Icon />
                      <span className="sr-only">
                        {label} {t('a11y.newTab')}
                      </span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Assinatura gigante, cortada pela borda */}
        <p
          aria-hidden="true"
          className="pointer-events-none mt-16 select-none whitespace-nowrap font-display text-[19vw] font-medium italic leading-[0.8] tracking-[-0.05em] text-paper/90 sm:text-[17vw] xl:text-[15rem]"
          style={{ fontVariationSettings: "'SOFT' 100, 'WONK' 1, 'opsz' 144" }}
        >
          {t('brand.name')}
        </p>

        <div className="mt-8 flex flex-col-reverse items-start justify-between gap-4 border-t border-paper/20 pt-6 text-sm text-paper/70 sm:flex-row sm:items-center">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <motion.a href="#conteudo" initial="rest" whileHover="hover" whileFocus="hover" className="inline-flex items-center gap-2 text-paper">
            {t('footer.backToTop')}
            <ArrowIcon size={18} style={{ rotate: -90 }} />
          </motion.a>
        </div>
      </div>
    </footer>
  );
}
