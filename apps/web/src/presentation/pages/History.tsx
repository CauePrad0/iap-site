import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useSpring } from 'motion/react';
import { useContent } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import PageHero from '../components/PageHero';
import { Reveal } from '../motion';
import { QuoteIcon } from '../icons';

/**
 * Nossa História (/historia) como uma linha do tempo: cada capítulo é um
 * cartão branco (boa leitura), com o número no fio da esquerda, que se
 * "desenha" conforme a leitura avança.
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
      <PageHero label={t('nav.history')} title={t('history.title')} intro={history.intro} />

      <div className="mx-auto max-w-5xl px-4 pb-10 sm:px-8">
        <ol ref={ref} className="relative space-y-8 sm:space-y-12">
          {/* Fio da linha do tempo */}
          <span aria-hidden="true" className="absolute bottom-6 left-[27px] top-6 hidden w-1 rounded-full bg-gold-light sm:block" />
          <motion.span
            aria-hidden="true"
            className="absolute bottom-6 left-[27px] top-6 hidden w-1 origin-top rounded-full bg-gold sm:block"
            style={{ scaleY: line }}
          />

          {history.sections.map((section, i) => {
            const num = String(i + 1).padStart(2, '0');
            return (
              <li key={i} className="relative sm:pl-20">
                {/* Marcador com o número do capítulo */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-8 hidden h-14 w-14 items-center justify-center rounded-full bg-sage-dark font-display text-xl font-bold text-white shadow-[0_0_0_6px_var(--color-paper)] sm:flex"
                >
                  {num}
                </span>

                <Reveal className="sheet px-5 py-7 sm:px-10 sm:py-10">
                  <div className={`grid items-start gap-8 ${section.image ? 'md:grid-cols-[1.4fr_1fr] md:gap-10' : ''}`}>
                    <div>
                      {/* No celular o número fica dentro do cartão */}
                      <span
                        aria-hidden="true"
                        className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-sage-dark font-display font-bold text-white sm:hidden"
                      >
                        {num}
                      </span>
                      <h2 className="h-section text-forest">{section.title}</h2>
                      <div className="mt-2 h-1 w-14 rounded-full bg-gold" aria-hidden="true" />
                      <div className="prose-iap mt-6 max-w-[65ch] text-ink">
                        {section.paragraphs.map((p, j) => (
                          <p key={j}>{p}</p>
                        ))}
                      </div>
                    </div>

                    {section.image && (
                      <figure className="mx-auto w-full max-w-[18rem] rotate-[-2deg] md:mt-2">
                        <div className="rounded-[22px] bg-cream p-3 pb-4 shadow-[0_20px_40px_-26px_rgb(110_80_50/0.6)]">
                          <img src={section.image.src} alt={section.image.alt} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover" />
                          {section.image.caption && (
                            <figcaption className="mt-2 text-center font-semibold text-terracotta-dark">{section.image.caption}</figcaption>
                          )}
                        </div>
                      </figure>
                    )}
                  </div>

                  {section.quote && (
                    <blockquote className="mt-8 flex gap-3 rounded-[22px] bg-peach-light px-5 py-6 sm:gap-4 sm:px-8">
                      <span className="mt-1 shrink-0 text-terracotta-dark">
                        <QuoteIcon size={24} />
                      </span>
                      <p className="font-display text-[1.3rem] font-semibold leading-snug text-forest sm:text-[1.7rem]">{section.quote}</p>
                    </blockquote>
                  )}
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </article>
  );
}
