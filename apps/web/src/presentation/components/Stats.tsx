import { useId } from 'react';
import type { Stat } from '../../domain/types';
import { useLang } from '../hooks/useContent';
import { CountUp, Reveal } from '../motion';

/** Números de destaque em colunas com fios finos; contam ao aparecer */
export default function Stats({ title, stats, dark = false }: { title: string; stats: Stat[]; dark?: boolean }) {
  const lang = useLang();
  const titleId = useId();
  const cols = stats.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className={`eyebrow ${dark ? '!text-paper/70' : ''}`}>
        {title}
      </h2>
      <dl className={`mt-6 grid grid-cols-1 sm:grid-cols-2 ${cols} border-t ${dark ? 'border-paper/20' : 'border-line'}`}>
        {stats.map((s, i) => (
          <Reveal key={i} delay={i * 0.08} className={`flex flex-col-reverse border-b py-7 sm:pr-6 ${dark ? 'border-paper/20' : 'border-line'} lg:border-b-0 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:pl-6`}>
            <dt className={`mt-2 max-w-[16rem] leading-snug ${dark ? 'text-paper/75' : 'text-ink-soft'}`}>{s.label[lang]}</dt>
            <dd className={`font-display text-5xl font-medium tracking-tight sm:text-6xl ${dark ? 'text-paper' : 'text-ink'}`} style={{ fontVariationSettings: "'SOFT' 100, 'opsz' 144" }}>
              <CountUp stat={s} lang={lang} />
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
