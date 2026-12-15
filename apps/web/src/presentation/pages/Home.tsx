import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform } from 'motion/react';
import { site } from '../../config/site';
import { useContent } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import Grainient from '../effects/Grainient';
import { ArrowIcon, BasketIcon, BookIcon, HandsIcon, HeartIcon, QuoteIcon } from '../icons';
import { Marquee, Reveal, SplitTitle, EASE } from '../motion';
import { Blob, HeartDoodle, LeafDoodle, Squiggle } from '../components/Doodles';

const MotionLink = motion.create(Link);

/** Ícones dos valores, na ordem dos textos: fé em Deus, amor ao próximo, servir */
const VALUES = [
  { Icon: BookIcon, bubble: 'bg-gold-light' },
  { Icon: HandsIcon, bubble: 'bg-peach' },
  { Icon: BasketIcon, bubble: 'bg-leaf' },
] as const;

const PATHS = [
  { to: '/obras', key: 'works', Icon: BasketIcon, tint: 'bg-peach-light', bubble: 'bg-peach' },
  { to: '/depoimentos', key: 'testimonials', Icon: QuoteIcon, tint: 'bg-leaf', bubble: 'bg-sage-light/70' },
  { to: '/contribuir', key: 'contribute', Icon: HeartIcon, tint: 'bg-gold-light', bubble: 'bg-gold/60' },
] as const;

/** Página Inicial (/inicio) */
export default function Home() {
  const { t } = useTranslation();
  const content = useContent();
  usePageMeta(t('nav.home'));

  return (
    <>
      {/* 1. Abertura: texto de um lado, foto acolhida numa mancha do outro */}
      <header className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-10 pt-8 sm:px-8 sm:pt-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <motion.p className="tag" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
            <HeartIcon size={18} />
            {t('siteName')}
          </motion.p>
          <SplitTitle text={t('home.heroTitle')} className="display mt-5" delay={0.1} />
          <Reveal delay={0.35}>
            <div className="prose-iap mt-6 text-ink-soft">
              {content.home.intro.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <MotionLink to="/historia" className="btn btn-primary" initial="rest" whileHover="hover" whileFocus="hover">
                {t('home.historyButton')}
                <ArrowIcon size={20} />
              </MotionLink>
              <MotionLink to="/contribuir" className="btn btn-ghost" initial="rest" whileHover="hover" whileFocus="hover">
                <HeartIcon size={20} />
                {t('nav.contribute')}
              </MotionLink>
            </div>
          </Reveal>
        </div>

        <HeroPhoto />
      </header>

      {/* 2. Faixa de palavras, escrita à mão */}
      <Marquee
        items={t('home.marquee', { returnObjects: true }) as string[]}
        className="hand mx-2 mt-12 rounded-full bg-peach-light py-3 text-[2.2rem] text-forest sm:mx-4 sm:text-5xl"
      />

      {/* 3. O que nos move: valores com base em Deus (os números voltam aqui quando estiverem prontos: site.impactNumbers + <Stats />) */}
      <section aria-labelledby="values-title" className="mx-auto mt-20 max-w-6xl px-4 sm:px-8">
        <div className="rounded-[36px] bg-white px-6 py-12 shadow-[0_24px_50px_-36px_rgb(110_80_50/0.6)] sm:px-12">
          <SplitTitle as="h2" id="values-title" onView text={t('home.values.title')} className="h-section" />
          <Squiggle className="mt-2 h-4 w-40 text-gold" />
          <Reveal as="p" className="mt-6 max-w-2xl">
            <span className="hand block text-[2rem] leading-tight text-terracotta sm:text-[2.4rem]">{t('home.values.verse')}</span>
            <span className="mt-1 block font-semibold text-ink-soft">{t('home.values.verseRef')}</span>
          </Reveal>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {(t('home.values.items', { returnObjects: true }) as { title: string; text: string }[]).map((v, i) => {
              const { Icon, bubble } = VALUES[i % VALUES.length]!;
              return (
                <Reveal as="li" key={v.title} delay={i * 0.1} className="flex gap-4 md:flex-col">
                  <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-forest ${bubble}`}>
                    <Icon size={28} />
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-bold text-forest" style={{ fontVariationSettings: "'SOFT' 100" }}>
                      {v.title}
                    </h3>
                    <p className="mt-1 text-lg text-ink-soft">{v.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 4. Caminhos: três cartões coloridos */}
      <section aria-labelledby="paths-title" className="mx-auto mt-24 max-w-6xl px-4 sm:px-8">
        <SplitTitle as="h2" id="paths-title" onView text={t('home.cardsTitle')} className="h-section max-w-[20ch]" />
        <Squiggle className="mt-2 h-4 w-40 text-gold" />
        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {PATHS.map(({ to, key, Icon, tint, bubble }, i) => (
            <Reveal as="li" key={key} delay={i * 0.1}>
              <MotionLink
                to={to}
                initial="rest"
                whileHover="hover"
                whileFocus="hover"
                className={`group flex h-full flex-col rounded-[30px] p-7 transition-[translate,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_44px_-28px_rgb(110_80_50/0.6)] sm:p-8 ${tint}`}
              >
                <span className={`flex h-16 w-16 items-center justify-center rounded-full text-forest ${bubble}`}>
                  <Icon size={30} />
                </span>
                <span className="mt-6 font-display text-[2rem] font-bold leading-tight text-forest" style={{ fontVariationSettings: "'SOFT' 100" }}>
                  {t(`home.cards.${key}.title`)}
                </span>
                <span className="mt-2 flex-1 text-lg text-ink-soft">{t(`home.cards.${key}.text`)}</span>
                <span className="mt-6 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-sage-dark shadow-sm">
                  <ArrowIcon size={22} />
                </span>
              </MotionLink>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* 5. Chamada para contribuir, num gradiente ensolarado */}
      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-8">
        <Reveal className="relative isolate overflow-hidden rounded-[36px] px-7 py-14 sm:px-14 sm:py-20">
          <Grainient palette="aconchego" className="absolute inset-0 -z-10" />
          <LeafDoodle className="absolute right-8 top-8 hidden h-20 w-20 text-sage sm:block" />
          <SplitTitle as="h2" onView text={t('home.ctaTitle')} className="h-section max-w-[16ch]" />
          <p className="mt-5 max-w-lg text-xl text-ink-soft">{t('home.ctaText')}</p>
          <MotionLink to="/contribuir" className="btn btn-warm mt-8 px-9 text-lg" initial="rest" whileHover="hover" whileFocus="hover">
            <HeartIcon />
            {t('nav.contribute')}
          </MotionLink>
        </Reveal>
      </section>
    </>
  );
}

/** Foto original da Instituição numa moldura macia, com uma mancha pêssego atrás */
function HeroPhoto() {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);
  const img = site.backgroundImage;

  return (
    <motion.figure
      ref={ref}
      className="relative isolate mx-auto w-full max-w-lg"
      initial={{ opacity: 0, scale: 0.94, rotate: 2 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
    >
      <Blob variant={0} className="absolute -inset-6 -z-10 h-[calc(100%+3rem)] w-[calc(100%+3rem)] text-peach" />
      <Blob variant={2} className="absolute -bottom-10 -left-10 -z-10 h-32 w-32 text-sage-light/60" />
      <div className="relative aspect-[4/5] overflow-hidden rounded-[44%_56%_48%_52%/46%_44%_56%_54%] shadow-[0_30px_60px_-34px_rgb(110_80_50/0.7)] ring-8 ring-white">
        <motion.img
          src={img.src}
          width={img.width}
          height={img.height}
          alt={t('cover.illustrationAlt')}
          className="absolute inset-0 h-[110%] w-full object-cover will-change-transform"
          style={{ y, objectPosition: '30% 60%' }}
        />
      </div>
      <figcaption className="hand absolute -bottom-6 right-2 rotate-[-4deg] rounded-2xl bg-white px-4 py-1.5 text-2xl text-terracotta shadow-md">
        {t('home.photoCaption')}
      </figcaption>
      <HeartDoodle className="absolute -right-4 top-6 h-10 w-11 text-terracotta" delay={1} />
    </motion.figure>
  );
}
