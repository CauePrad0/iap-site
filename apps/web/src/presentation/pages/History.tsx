import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useSpring } from 'motion/react';
import { useContent } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import PageHero from '../components/PageHero';
import { Reveal, SplitTitle } from '../motion';
import { HeartIcon } from '../icons';

/**
 * Nossa História (/historia) como uma linha do tempo: o fio da esquerda
 * se "desenha" conforme a leitura avança.
 * O texto vem de src/content/{pt,es,en}.json → "history".
 */
export default function History() {
  const { t } = useTranslation();
  const { history } = useContent();
  usePageMeta(t('history.title'));
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <article>
      <PageHero index="02" label={t('nav.history')} title={t('history.title')} intro={history.intro} />

      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <ol ref={ref} className="relative">
          {/* Fio da linha do tempo */}
          <span aria-hidden="true" className="absolute bottom-0 left-[19px] top-0 w-1 rounded-full bg-peach-light sm:left-[23px]" />
          <motion.span aria-hidden="true" className="absolute bottom-0 left-[19px] top-0 w-1 origin-top rounded-full bg-gold sm:left-[23px]" style={{ scaleY: line }} />

          {history.sections.map((section, i) => (
            <li key={i} className="relative pb-20 pl-16 sm:pl-24">
              {/* Marcador */}
              <motion.span
                aria-hidden="true"
                className="absolute left-0 top-1 flex h-10 w-10 items-center justify-center rounded-full bg-peach text-terracotta-dark shadow-[0_0_0_6px_var(--color-paper)] sm:h-12 sm:w-12"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: '0px 0px -20% 0px' }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              >
                <HeartIcon size={20} />
              </motion.span>

              <div className={`grid items-start gap-10 ${section.image ? 'lg:grid-cols-[1.2fr_1fr]' : ''}`}>
                <div>
                  <p className="hand text-3xl leading-none text-terracotta">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <SplitTitle as="h2" onView text={section.title} className="h-section mt-3" />
                  <Reveal delay={0.15} className="prose-iap mt-6 max-w-2xl">
                    {section.paragraphs.map((p, j) => (
                      <p key={j}>{p}</p>
                    ))}
                  </Reveal>
                </div>

                {section.image && (
                  <motion.figure
                    className="relative mx-auto w-full max-w-sm lg:mt-10"
                    initial={{ opacity: 0, y: 40, rotate: i % 2 ? 6 : -6 }}
                    whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? 2 : -2 }}
                    viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {/* Fita adesiva */}
                    <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 h-7 w-28 -translate-x-1/2 rotate-[-3deg] rounded-sm bg-peach/80" />
                    <div className="rounded-[22px] bg-white p-3 pb-4 shadow-[0_24px_50px_-28px_rgb(110_80_50/0.6)]">
                      <img src={section.image.src} alt={section.image.alt} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover" />
                      {section.image.caption && (
                        <figcaption className="hand mt-2 text-center text-2xl text-terracotta">{section.image.caption}</figcaption>
                      )}
                    </div>
                  </motion.figure>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}
