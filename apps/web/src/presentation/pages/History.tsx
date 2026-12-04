import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useSpring } from 'motion/react';
import { useContent } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import PageHero from '../components/PageHero';
import { Reveal, SplitTitle } from '../motion';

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
          <span aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-px bg-line sm:left-[15px]" />
          <motion.span aria-hidden="true" className="absolute bottom-0 left-[10px] top-0 w-[3px] origin-top rounded-full bg-mango sm:left-[14px]" style={{ scaleY: line }} />

          {history.sections.map((section, i) => (
            <li key={i} className="relative pb-20 pl-12 sm:pl-20">
              {/* Marcador */}
              <motion.span
                aria-hidden="true"
                className="absolute left-0 top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-paper sm:h-8 sm:w-8"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: '0px 0px -20% 0px' }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              >
                <span className="h-2 w-2 rounded-full bg-mango sm:h-2.5 sm:w-2.5" />
              </motion.span>

              <div className={`grid items-start gap-10 ${section.image ? 'lg:grid-cols-[1.2fr_1fr]' : ''}`}>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-mango-dark">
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
                    <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 h-7 w-28 -translate-x-1/2 rotate-[-3deg] bg-gold/60 mix-blend-multiply" />
                    <div className="bg-white p-3 pb-4 shadow-[0_24px_50px_-28px_rgb(31_43_29/0.55)] ring-1 ring-ink/10">
                      <img src={section.image.src} alt={section.image.alt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                      {section.image.caption && (
                        <figcaption className="mt-3 text-center font-display text-lg italic text-ink-soft">{section.image.caption}</figcaption>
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
