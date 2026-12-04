import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { site } from '../../config/site';
import { ArrowIcon } from '../icons';
import { usePageMeta } from '../hooks/usePageMeta';
import { EASE } from '../motion';

const MotionLink = motion.create(Link);

/**
 * Capa (/): a foto da Instituição em tela cheia (arquivo original, sem
 * recompressão), o nome em tipografia grande e o selo giratório com a
 * foto de vovó Ana.
 */
export default function Cover() {
  const { t } = useTranslation();
  usePageMeta();
  const img = site.backgroundImage;
  const name = t('brand.name');

  return (
    <section className="relative isolate flex h-dvh min-h-[560px] flex-col justify-end overflow-hidden">
      {/* Foto: entra com um "zoom" lento de câmera */}
      <motion.img
        src={img.src}
        width={img.width}
        height={img.height}
        alt={t('cover.illustrationAlt')}
        fetchPriority="high"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
        style={{ objectPosition: img.focus }}
        initial={{ scale: 1.14 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.6, ease: EASE }}
      />
      {/* Véu de papel embaixo para o texto ficar legível */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-paper via-paper/55 to-transparent" />

      <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-8 sm:pb-14">
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease: EASE }}>
          {t('cover.place')}
        </motion.p>

        <h1 aria-label={t('siteName')} className="mt-4">
          <motion.span
            aria-hidden="true"
            className="block text-sm font-semibold uppercase tracking-[0.32em] text-ink-soft sm:text-base"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.45 }}
          >
            {t('brand.kicker')}
          </motion.span>
          <span aria-hidden="true" className="display mt-1 block !text-[clamp(4.2rem,17vw,13rem)] italic">
            {[...name].map((ch, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 1.1, delay: 0.5 + i * 0.045, ease: EASE }}
                >
                  {ch === ' ' ? ' ' : ch}
                </motion.span>
              </span>
            ))}
          </span>
        </h1>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 1.05, ease: EASE }}>
            <p className="max-w-md font-display text-xl italic text-ink-soft sm:text-2xl">{t('cover.tagline')}</p>
            <MotionLink to="/inicio" className="btn btn-primary mt-6 px-8 text-lg" initial="rest" whileHover="hover" whileFocus="hover">
              {t('cover.enter')}
              <ArrowIcon />
            </MotionLink>
          </motion.div>

          <Stamp />
        </div>
      </div>
    </section>
  );
}

/** Selo: foto de vovó Ana com um texto circular girando em volta */
function Stamp() {
  const { t } = useTranslation();
  const text = t('cover.stamp');
  return (
    <motion.figure
      className="relative h-32 w-32 shrink-0 self-end sm:h-40 sm:w-40"
      initial={{ opacity: 0, scale: 0.8, rotate: -20 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ duration: 1.2, delay: 1.2, ease: EASE }}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full animate-[spin_28s_linear_infinite] text-ink">
        <defs>
          <path id="stamp-circle" d="M50 50m-41 0a41 41 0 1 1 82 0a41 41 0 1 1-82 0" />
        </defs>
        <text fontSize="8.6" fontWeight="600" letterSpacing="1.4" fill="currentColor" style={{ textTransform: 'uppercase' }}>
          <textPath href="#stamp-circle" textLength="257">
            {text}
          </textPath>
        </text>
      </svg>
      <img
        src={site.anaPhoto}
        alt={t('cover.photoAlt')}
        width={120}
        height={120}
        className="absolute inset-[19%] h-[62%] w-[62%] rounded-full object-cover ring-2 ring-gold"
      />
    </motion.figure>
  );
}
