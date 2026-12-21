import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { site } from '../../config/site';
import type { LocalizedWork } from '../../domain/types';
import { useWorks } from '../hooks/useContent';
import { mailto } from '../utils/mailto';
import { usePageMeta } from '../hooks/usePageMeta';
import PageHero from '../components/PageHero';
import PhotoCarousel from '../components/PhotoCarousel';
import Grainient from '../effects/Grainient';
import { HandsIcon, MailIcon, NamedIcon } from '../icons';
import { LeafDoodle } from '../components/Doodles';
import { EASE, Reveal, SplitTitle } from '../motion';

/**
 * Obras (/obras). Os itens vêm de src/content/works.json:
 * para adicionar uma obra, basta acrescentar um item lá.
 */
export default function Works() {
  const { t } = useTranslation();
  const works = useWorks();
  usePageMeta(t('works.title'));

  return (
    <div>
      <PageHero index="03" label={t('nav.works')} title={t('works.title')} intro={t('works.intro')} />

      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {works.length === 0 ? (
          <p className="sheet px-6 py-5 text-lg text-ink-soft">{t('works.empty')}</p>
        ) : (
          <ul className="space-y-6">
            {works.map((w, i) => (
              <Reveal as="li" key={w.id} delay={i * 0.05} className="sheet px-6 sm:px-10">
                <WorkItem work={w} />
              </Reveal>
            ))}
          </ul>
        )}

        {/* Chamada para voluntários (respondem por e-mail) */}
        {site.contactEmail && (
          <section className="relative isolate mt-24 overflow-hidden rounded-[36px] px-6 py-14 sm:px-14 sm:py-20">
            <Grainient palette="pessego" className="absolute inset-0 -z-10" />
            <LeafDoodle className="absolute right-8 top-8 hidden h-20 w-20 text-sage sm:block" />
            <div className="grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <motion.span
                  className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white text-terracotta-dark shadow-sm"
                  initial="rest"
                  whileInView="hover"
                  viewport={{ once: true }}
                >
                  <HandsIcon size={32} />
                </motion.span>
                <SplitTitle as="h2" onView text={t('works.volunteerTitle')} className="h-section mt-6 max-w-[18ch]" />
              </div>
              <Reveal delay={0.15}>
                <p className="text-xl text-ink-soft">{t('works.volunteerText')}</p>
                <motion.a
                  href={mailto(site.contactEmail, t('works.volunteerEmail.subject'), t('works.volunteerEmail.body'))}
                  className="btn btn-primary mt-7 text-left"
                  initial="rest"
                  whileHover="hover"
                  whileFocus="hover"
                >
                  <MailIcon />
                  {t('works.volunteerButton')}
                </motion.a>
                <p className="mt-3 text-ink-soft">{site.contactEmail}</p>
              </Reveal>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function WorkItem({ work }: { work: LocalizedWork }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const { title, summary, details, facts } = work.text;
  const hasPhotos = work.photos.length > 0;

  return (
    <motion.article initial="rest" whileHover="hover" className={`grid gap-6 py-8 md:py-10 ${hasPhotos ? 'md:grid-cols-2 md:gap-12' : 'md:grid-cols-[4rem_1fr_1fr] md:gap-10'}`}>
      {/* Com fotos: texto numa coluna e carrossel na outra. Sem fotos ("contents"): ícone, texto e detalhes em três colunas */}
      <div className={hasPhotos ? 'flex flex-col gap-6 md:justify-center' : 'contents'}>
        <div className="flex items-center gap-4 md:flex-col md:items-start">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-peach text-terracotta-dark" aria-hidden="true">
            <NamedIcon name={work.icon} size={32} />
          </span>
        </div>

        <div>
          {work.image && <img src={work.image} alt="" loading="lazy" className="mb-6 aspect-[16/10] w-full rounded-2xl object-cover" />}
          <h2 className="font-display text-4xl leading-tight sm:text-[2.6rem]">{title}</h2>
          <p className="mt-4 text-lg">{summary}</p>
        </div>

        <div>
          {facts.length > 0 && (
            <ul className="space-y-2">
              {facts.map((f, i) => (
                <li key={i} className="flex gap-3 text-lg text-ink-soft">
                  <span aria-hidden="true" className="mt-[0.55em] h-2.5 w-2.5 shrink-0 rounded-full bg-gold" />
                  {f}
                </li>
              ))}
            </ul>
          )}
          {details.length > 0 && (
            <>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={detailsId}
                    key="details"
                    className="overflow-hidden"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                  >
                    <div className="prose-iap pt-5">
                      {details.map((d, i) => (
                        <p key={i}>{d}</p>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={open ? detailsId : undefined}
                onClick={() => setOpen((o) => !o)}
                className="btn btn-ghost btn-sm mt-6"
              >
                {open ? t('works.less') : t('works.more')}
                <motion.span aria-hidden="true" animate={{ rotate: open ? 45 : 0 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }} className="text-xl leading-none">
                  +
                </motion.span>
              </button>
            </>
          )}
        </div>
      </div>

      {hasPhotos && <PhotoCarousel photos={work.photos} title={title} />}
    </motion.article>
  );
}
