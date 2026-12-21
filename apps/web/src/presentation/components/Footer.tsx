import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { site } from '../../config/site';
import { FacebookIcon, InstagramIcon, MailIcon, WhatsappIcon, YoutubeIcon, ArrowIcon } from '../icons';
import { NAV_ITEMS } from './nav';
import Grainient from '../effects/Grainient';
import { Wordmark } from './Header';
import { HeartDoodle } from './Doodles';

/** Rodapé verde-folha, com cantos arredondados e um bilhete de carinho */
export default function Footer() {
  const { t } = useTranslation();
  const socials = [
    { href: site.social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: site.social.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: site.social.youtube, label: 'YouTube', Icon: YoutubeIcon },
    { href: site.social.whatsapp ? `https://wa.me/${site.social.whatsapp}` : '', label: 'WhatsApp', Icon: WhatsappIcon },
  ].filter((s) => s.href);

  return (
    <footer className="px-2 pb-2 pt-24 sm:px-4 sm:pb-4">
      <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[36px] text-white">
        <Grainient palette="folhas" speed={0.6} className="absolute inset-0 -z-10" />
        <div className="px-6 pb-8 pt-14 sm:px-12 sm:pt-16">
          {/* Bilhete de carinho */}
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <img src={site.anaPhoto} alt="" width={84} height={84} className="h-20 w-20 rounded-full object-cover ring-4 ring-gold/80" />
            <p className="hand max-w-xl text-3xl leading-tight text-gold-light sm:text-4xl">{t('footer.memory')}</p>
            <HeartDoodle className="hidden h-10 w-11 text-peach sm:block" />
          </div>

          <div className="mt-12 grid gap-10 border-t border-white/15 pt-10 md:grid-cols-[1.3fr_1fr_1fr]">
            <div>
              <Wordmark light />
              <p className="mt-4 max-w-xs text-white/75">{site.location}</p>
            </div>

            <nav aria-label={t('nav.menu')}>
              <p className="font-bold text-gold-light">{t('nav.menu')}</p>
              <ul className="mt-2">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="inline-flex min-h-11 items-center text-lg text-white/90 transition-colors hover:text-peach">
                      {t(item.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {(site.contactEmail || socials.length > 0) && (
              <div>
                <p className="font-bold text-gold-light">{t('footer.contact')}</p>
                {site.contactEmail && (
                  <motion.a
                    href={`mailto:${site.contactEmail}`}
                    initial="rest"
                    whileHover="hover"
                    whileFocus="hover"
                    className="mt-2 inline-flex min-h-11 items-center gap-2 break-all text-lg text-white/90 hover:text-peach"
                  >
                    <MailIcon size={20} />
                    {site.contactEmail}
                  </motion.a>
                )}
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
                          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white hover:text-forest"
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
            )}
          </div>

          <div className="mt-10 flex flex-col-reverse items-start justify-between gap-4 border-t border-white/15 pt-6 text-sm text-white/70 sm:flex-row sm:items-center">
            <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
            <motion.a href="#conteudo" initial="rest" whileHover="hover" whileFocus="hover" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-5 py-2 font-bold text-white hover:bg-white/25">
              {t('footer.backToTop')}
              <ArrowIcon size={18} style={{ rotate: -90 }} />
            </motion.a>
          </div>
        </div>
      </div>
    </footer>
  );
}
