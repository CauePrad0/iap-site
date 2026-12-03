import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Testimonial } from '../../domain/types';
import { formatDate } from '../utils/format';
import { useLang } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import { useDependencies } from '../providers/DependenciesProvider';
import PageHeading from '../components/PageHeading';
import TestimonialForm from '../components/TestimonialForm';
import { QuoteIcon } from '../components/Icons';
import { Glass } from '../glass/Glass';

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

  const notice = (text: string) => (
    <Glass variant="panel" className="mx-auto max-w-xl rounded-3xl px-6 py-5 text-center text-lg text-ink-soft">
      {text}
    </Glass>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6">
      <PageHeading title={t('testimonials.title')} intro={t('testimonials.intro')} />

      <div className="flex flex-col items-center gap-3">
        <Glass as="a" href="#formulario" variant="clear" interactive className="btn">
          {t('testimonials.form.title')}
        </Glass>
        {demo && <p className="rounded-full bg-white/75 px-4 py-1 text-center text-sm text-ink-soft">{t('testimonials.storageNotice')}</p>}
      </div>

      <section aria-labelledby="list-title" className="mt-10" aria-busy={items === null && !error}>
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
          <ul className="space-y-6">
            {items.map((item) => (
              <li key={item.id}>
                {/* lang = idioma original: o texto não é traduzido */}
                <Glass as="figure" variant="panel" lang={item.language} className="rounded-[32px] px-6 py-7 sm:px-10">
                  <QuoteIcon width={36} height={36} className="absolute right-5 top-5 text-gold-dark" />
                  <blockquote className="whitespace-pre-line pr-8 font-serif text-xl leading-relaxed text-ink sm:text-2xl">
                    {item.message}
                  </blockquote>
                  <figcaption className="mt-4 border-t border-gold/50 pt-3">
                    <span className="block font-bold text-sage-dark">{item.name}</span>
                    {item.relation && <span className="block text-ink-soft">{item.relation}</span>}
                    <span className="mt-1 block text-sm text-ink-soft" lang={lang}>
                      {formatDate(item.createdAt, lang)}
                      {item.language !== lang && ` · ${t('testimonials.writtenIn', { lang: t(`languages.${item.language}`) })}`}
                    </span>
                  </figcaption>
                </Glass>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="formulario" aria-labelledby="form-title" className="mt-12 scroll-mt-28">
        <TestimonialForm />
      </section>
    </div>
  );
}
