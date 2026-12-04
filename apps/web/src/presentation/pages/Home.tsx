import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform } from 'motion/react';
import { site } from '../../config/site';
import { useContent } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import Stats from '../components/Stats';
import Grainient from '../effects/Grainient';
import { ArrowIcon, ArrowUpRightIcon, BasketIcon, HeartIcon, QuoteIcon } from '../icons';
import { EASE, Marquee, Reveal, SplitTitle } from '../motion';

const MotionLink = motion.create(Link);

const PATHS = [
  { to: '/obras', key: 'works', Icon: BasketIcon },
  { to: '/depoimentos', key: 'testimonials', Icon: QuoteIcon },
  { to: '/contribuir', key: 'contribute', Icon: HeartIcon },
] as const;

/** Página Inicial (/inicio) */
export default function Home() {
  const { t } = useTranslation();
  const content = useContent();
  usePageMeta(t('nav.home'));

  return (
    <>
      {/* 1. Abertura */}
      <header className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-8 sm:pt-16">
        <motion.p className="eyebrow" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: EASE }}>
          <span className="tabular-nums text-mango-dark">01</span> {t('siteName')}
        </motion.p>
        <SplitTitle text={t('home.heroTitle')} className="display mt-6 max-w-[14ch]" delay={0.1} />
        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.2fr] md:gap-16">
          <span aria-hidden="true" className="hidden md:block" />
          <Reveal delay={0.3}>
            <div className="prose-iap text-ink-soft">
              {content.home.intro.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <MotionLink to="/historia" className="btn btn-ghost mt-7" initial="rest" whileHover="hover" whileFocus="hover">
              {t('home.historyButton')}
              <ArrowIcon size={20} />
            </MotionLink>
          </Reveal>
        </div>
      </header>

      {/* 2. Foto da Instituição com parallax */}
      <ParallaxPhoto />

      {/* 3. Faixa de palavras */}
      <Marquee
        items={t('home.marquee', { returnObjects: true }) as string[]}
        className="mt-16 border-y border-ink bg-ink py-5 font-display text-3xl italic text-paper sm:text-5xl"
      />

      {/* 4. Números */}
      <div className="mx-auto mt-20 max-w-7xl px-4 sm:px-8">
        <Stats title={t('home.impactTitle')} stats={site.impactNumbers} />
      </div>

      {/* 5. Caminhos */}
      <section aria-labelledby="paths-title" className="mx-auto mt-24 max-w-7xl px-4 sm:px-8">
        <SplitTitle as="h2" onView text={t('home.cardsTitle')} className="h-section max-w-[18ch]" />
        <ul className="mt-10 border-t border-ink">
          {PATHS.map(({ to, key, Icon }, i) => (
            <Reveal as="li" key={key} delay={i * 0.06} className="border-b border-ink">
              <MotionLink
                to={to}
                initial="rest"
                whileHover="hover"
                whileFocus="hover"
                className="group relative isolate grid grid-cols-[auto_1fr_auto] items-center gap-4 overflow-hidden py-7 sm:gap-8 sm:py-9"
              >
                {/* Fundo que sobe no hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-gold transition-transform duration-500 ease-out-quint group-hover:scale-y-100 group-focus-visible:scale-y-100"
                />
                <span className="flex items-center gap-3 pl-1 sm:gap-6 sm:pl-3">
                  <span className="text-sm font-semibold tabular-nums text-mango-dark group-hover:text-ink">0{i + 1}</span>
                  <span className="hidden h-14 w-14 items-center justify-center rounded-full ring-1 ring-ink/25 sm:flex">
                    <Icon size={26} />
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-3xl leading-none tracking-tight transition-transform duration-500 ease-out-quint group-hover:translate-x-2.5 sm:text-5xl">
                    {t(`home.cards.${key}.title`)}
                  </span>
                  <span className="mt-2 block text-ink-soft sm:text-lg">{t(`home.cards.${key}.text`)}</span>
                </span>
                <span className="pr-1 sm:pr-3">
                  <ArrowUpRightIcon size={30} />
                </span>
              </MotionLink>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* 6. Chamada para contribuir, sobre o gradiente animado */}
      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-8">
        <div className="relative isolate overflow-hidden rounded-[28px] px-6 py-16 text-paper sm:px-14 sm:py-24">
          <Grainient palette="quintal" className="absolute inset-0 -z-10" />
          <SplitTitle as="h2" onView text={t('home.ctaTitle')} className="h-section max-w-[14ch] !text-paper [&_em]:!text-gold" />
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-md text-lg text-paper/85">{t('home.ctaText')}</p>
            <MotionLink to="/contribuir" className="btn btn-light mt-8 px-8 text-lg" initial="rest" whileHover="hover" whileFocus="hover">
              {t('nav.contribute')}
              <ArrowIcon />
            </MotionLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}

/** Foto original da Instituição; ao rolar, ela "assenta" (zoom e deslocamento suaves) */
function ParallaxPhoto() {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const img = site.backgroundImage;

  return (
    <figure ref={ref} className="mx-auto max-w-7xl px-4 sm:px-8">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] sm:aspect-[16/9]">
        <motion.img
          src={img.src}
          width={img.width}
          height={img.height}
          alt={t('cover.illustrationAlt')}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{ scale, y, objectPosition: img.focus }}
        />
      </div>
      <figcaption className="mt-3 flex items-center justify-between text-sm text-ink-soft">
        <span>{t('home.photoCaption')}</span>
        <span className="tabular-nums">7°55′S · 34°49′W</span>
      </figcaption>
    </figure>
  );
}
