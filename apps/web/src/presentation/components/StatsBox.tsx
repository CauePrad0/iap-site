import { useId } from 'react';
import type { Stat } from '../../domain/types';
import { formatStat } from '../utils/format';
import { useLang } from '../hooks/useContent';
import { Glass } from '../glass/Glass';

/** Painel com números de destaque (impacto ou financeiros) */
export default function StatsBox({ title, stats }: { title: string; stats: Stat[] }) {
  const lang = useLang();
  const titleId = useId();
  return (
    <Glass as="section" variant="panel" aria-labelledby={titleId} className="rounded-[32px] px-5 py-8 sm:px-10">
      <h2 id={titleId} className="text-center text-3xl">
        {title}
      </h2>
      <dl className={`mt-6 grid grid-cols-2 gap-6 ${stats.length >= 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
        {stats.map((s, i) => (
          <div key={i} className="flex flex-col-reverse items-center text-center max-md:last:odd:col-span-2">
            <dt className="mt-1 text-base leading-snug text-ink-soft">{s.label[lang]}</dt>
            <dd className="font-serif text-4xl font-bold text-sage-dark sm:text-5xl">{formatStat(s, lang)}</dd>
          </div>
        ))}
      </dl>
    </Glass>
  );
}
