import { useId } from 'react';
import type { Stat } from '../../domain/types';
import { useLang } from '../hooks/useContent';
import { CountUp, Reveal } from '../motion';

const TINTS = ['bg-peach-light', 'bg-leaf', 'bg-gold-light', 'bg-white'];

/** Números de destaque em cartões macios e coloridos; contam ao aparecer */
export default function Stats({ title, stats }: { title: string; stats: Stat[] }) {
  const lang = useLang();
  const titleId = useId();
  const cols = stats.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="h-section">
        {title}
      </h2>
      <dl className={`mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 ${cols}`}>
        {stats.map((s, i) => (
          <Reveal key={i} delay={i * 0.08} className={`flex flex-col-reverse rounded-[26px] px-6 py-7 ${TINTS[i % TINTS.length]}`}>
            <dt className="mt-1 text-lg leading-snug text-ink-soft">{s.label[lang]}</dt>
            <dd className="font-display text-5xl font-bold text-forest sm:text-[3.4rem]" style={{ fontVariationSettings: "'SOFT' 100, 'opsz' 72" }}>
              <CountUp stat={s} lang={lang} />
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
