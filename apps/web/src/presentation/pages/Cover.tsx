import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { site } from '../../config/site';
import { ArrowIcon } from '../icons';
import { usePageMeta } from '../hooks/usePageMeta';
import { EASE } from '../motion';
import { HeartDoodle } from '../components/Doodles';

const MotionLink = motion.create(Link);

/**
 * Capa (/): a foto da Instituição em tela cheia (arquivo original, sem
 * recompressão) e um cartão de boas-vindas acolhedor, com a foto de
 * vovó Ana num selo que gira devagar.
 */
export default function Cover() {
  const { t } = useTranslation();
  usePageMeta();
  const img = site.backgroundImage;

  return (
    <section className="relative isolate flex min-h-dvh items-end px-3 pb-3 pt-28 sm:items-center sm:px-8 sm:pb-8">
      {/* Foto: entra com um "zoom" lento e suave */}
      <motion.img
        src={img.src}
        width={img.width}
        height={img.height}
        alt={t('cover.illustrationAlt')}
        fetchPriority="high"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
        style={{ objectPosition: img.focus }}
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 3, ease: EASE }}
      />
      {/* Luz quente de fim de tarde por cima da foto */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-tr from-peach/70 via-cream/10 to-transparent" />

      {/* Cartão de boas-vindas */}
      <motion.div
        className="relative w-full max-w-xl rounded-[36px] bg-white/92 px-7 pb-9 pt-8 shadow-[0_30px_60px_-30px_rgb(110_80_50/0.6)] backdrop-blur-sm sm:ml-[4vw] sm:px-11 sm:pb-11 sm:pt-10"
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.3, ease: EASE }}
      >
        <Stamp />

        <p className="hand text-[2rem] leading-none text-terracotta sm:text-[2.4rem]">{t('cover.welcome')}</p>
        <h1 aria-label={t('siteName')} className="mt-3">
          <span aria-hidden="true" className="block text-base font-bold text-terracotta-dark sm:text-lg">
            {t('brand.kicker')}
          </span>
          <span aria-hidden="true" className="display block !text-[clamp(3.2rem,11vw,5.6rem)] !leading-[0.95]">
            {t('brand.name')}
          </span>
        </h1>
        <p className="mt-4 max-w-sm text-lg text-ink-soft">{t('cover.tagline')}</p>
        <p className="mt-1 text-base text-ink-soft">{t('cover.place')}</p>

        <MotionLink to="/inicio" className="btn btn-primary mt-7 px-9 text-lg" initial="rest" whileHover="hover" whileFocus="hover">
          {t('cover.enter')}
          <ArrowIcon />
        </MotionLink>

        <HeartDoodle className="absolute bottom-8 right-8 hidden h-10 w-11 text-terracotta/70 sm:block" delay={1.4} />
      </motion.div>
    </section>
  );
}

/** Selo: foto de vovó Ana com um texto circular girando devagar em volta */
function Stamp() {
  const { t } = useTranslation();
  return (
    <motion.figure
      className="absolute -top-16 right-4 h-32 w-32 sm:-right-14 sm:-top-14 sm:h-40 sm:w-40"
      initial={{ opacity: 0, scale: 0.7, rotate: -25 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.9 }}
    >
      <div className="absolute inset-0 rounded-full bg-gold-light shadow-[0_16px_30px_-18px_rgb(110_80_50/0.7)]" />
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full animate-[spin_40s_linear_infinite] text-terracotta-dark">
        <defs>
          <path id="stamp-circle" d="M50 50m-40 0a40 40 0 1 1 80 0a40 40 0 1 1-80 0" />
        </defs>
        <text fontSize="8.4" fontWeight="800" letterSpacing="1.2" fill="currentColor" style={{ textTransform: 'uppercase' }}>
          <textPath href="#stamp-circle" textLength="250">
            {t('cover.stamp')}
          </textPath>
        </text>
      </svg>
      <img
        src={site.anaPhoto}
        alt={t('cover.photoAlt')}
        width={120}
        height={120}
        className="absolute inset-[20%] h-[60%] w-[60%] rounded-full object-cover ring-[3px] ring-white"
      />
    </motion.figure>
  );
}
