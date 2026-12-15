import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import type { Testimonial } from '../../domain/types';
import { formatDate } from '../utils/format';
import { useLang } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import { useDependencies } from '../providers/DependenciesProvider';
import PageHero from '../components/PageHero';
import TestimonialForm from '../components/TestimonialForm';
import { ArrowDownIcon } from '../icons';
import { Reveal } from '../motion';

/** Depoimentos (/depoimentos): lista dos aprovados + formulário */
export default function Testimonials() {
  const { t } = useTranslation();
  const lang = useLang();
  const { listApprovedTestimonials, serverInfo } = useDependencies();
  usePageMeta(t('testimonials.title'));

  const [items, setItems] = useState<Testimonial[] | null>(null);
  const [error, setError] = useState(false);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    let alive = true;
    listApprovedTestimonials
      .execute()
      .then((list) => alive && setItems(list))
      .catch(() => alive && setError(true));
    serverInfo.storage().then((s) => alive && setDemo(s === 'memory'));
    return () => {
      alive = false;
    };
  }, [listApprovedTestimonials, serverInfo]);

  const notice = (text: string) => <p className="sheet px-6 py-5 text-lg text-ink-soft">{text}</p>;

  return (
    <div>
      <PageHero index="04" label={t('nav.testimonials')} title={t('testimonials.title')} intro={t('testimonials.intro')}>
        <a href="#formulario" className="btn btn-ghost btn-sm mt-5">
          {t('testimonials.form.title')}
          <ArrowDownIcon size={18} />
        </a>
        {demo && <p className="mt-4 text-sm text-ink-soft">{t('testimonials.storageNotice')}</p>}
      </PageHero>

      <section aria-labelledby="list-title" className="mx-auto max-w-7xl px-4 sm:px-8" aria-busy={items === null && !error}>
        <h2 id="list-title" className="sr-only">
          {t('testimonials.listTitle')}
        </h2>
        {error ? (
          notice(t('testimonials.loadError'))
        ) : items === null ? (
          notice(t('testimonials.loading'))
        ) : items.length === 0 ? (
          notice(t('testimonials.empty'))
        ) : (
          <ul className="gap-6 md:columns-2 xl:columns-3">
            {items.map((item, i) => (
              <Reveal as="li" key={item.id} delay={(i % 3) * 0.08} className="mb-6 break-inside-avoid">
                {/* lang = idioma original: o texto não é traduzido */}
                <motion.figure
                  lang={item.language}
                  whileHover={{ y: -4, rotate: i % 2 ? 0.8 : -0.8 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className={`relative rounded-[30px] px-6 pb-7 pt-14 sm:px-8 ${
                    i % 3 === 1 ? 'bg-leaf' : i % 3 === 2 ? 'bg-peach-light' : 'sheet'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-6 top-2 font-display text-8xl font-bold leading-none text-terracotta/80"
                  >
                    “
                  </span>
                  <blockquote className="whitespace-pre-line text-xl leading-relaxed">{item.message}</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white font-display text-lg font-bold text-terracotta-dark shadow-sm">
                      {item.name.trim().charAt(0).toUpperCase()}
                    </span>
                    <span>
                    <span className="hand block text-2xl leading-none text-forest">{item.name}</span>
                    {item.relation && <span className="block text-ink-soft">{item.relation}</span>}
                    <span className="block text-sm text-ink-soft" lang={lang}>
                      {formatDate(item.createdAt, lang)}
                      {item.language !== lang && ` · ${t('testimonials.writtenIn', { lang: t(`languages.${item.language}`) })}`}
                    </span>
                    </span>
                  </figcaption>
                </motion.figure>
              </Reveal>
            ))}
          </ul>
        )}
      </section>

      <section id="formulario" aria-labelledby="form-title" className="mx-auto mt-20 max-w-7xl scroll-mt-24 px-4 sm:px-8">
        <TestimonialForm />
      </section>
    </div>
  );
}
