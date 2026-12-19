import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { site } from '../../config/site';
import { ArrowIcon } from '../icons';
import { usePageMeta } from '../hooks/usePageMeta';
import { EASE } from '../motion';
import { HeartDoodle } from '../components/Doodles';
import IntroVideo, { shouldPlayIntro } from '../components/IntroVideo';

const MotionLink = motion.create(Link);

/**
 * Capa (/): a foto da Instituição em tela cheia (arquivo original, sem
 * recompressão) e um cartão de boas-vindas acolhedor, com a foto de
 * Ana Prado numa moldura redonda. Na primeira visita, um vídeo de abertura
 * toca antes e a capa (com o botão Entrar) aparece quando ele termina.
 */
export default function Cover() {
  usePageMeta();
  const [showIntro, setShowIntro] = useState(shouldPlayIntro);

  return (
    <>
      <AnimatePresence>{showIntro && <IntroVideo onDone={() => setShowIntro(false)} />}</AnimatePresence>
      {!showIntro && <CoverCard />}
    </>
  );
}

function CoverCard() {
  const { t } = useTranslation();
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

/** Foto de Ana Prado numa moldura redonda e parada */
function Stamp() {
  const { t } = useTranslation();
  return (
    <motion.figure
      className="absolute -top-16 right-4 h-32 w-32 sm:-right-12 sm:-top-14 sm:h-40 sm:w-40"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.8, ease: EASE }}
    >
      <div className="absolute inset-0 rounded-full bg-gold-light shadow-[0_16px_30px_-18px_rgb(110_80_50/0.7)]" />
      <img
        src={site.anaPhoto}
        alt={t('cover.photoAlt')}
        width={160}
        height={160}
        className="absolute inset-[8%] h-[84%] w-[84%] rounded-full object-cover ring-4 ring-white"
      />
    </motion.figure>
  );
}
