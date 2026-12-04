import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { SplitTitle, EASE } from '../motion';

/**
 * Abertura editorial das páginas internas: número da seção, título grande
 * que entra palavra por palavra e uma introdução alinhada à direita.
 */
export default function PageHero({
  index,
  label,
  title,
  intro,
  children,
}: {
  index: string;
  label: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <header className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-8 sm:pb-16 sm:pt-16">
      <motion.p className="eyebrow" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: EASE }}>
        <span className="tabular-nums text-mango-dark">{index}</span> {label}
      </motion.p>
      <div className="mt-6 grid items-end gap-8 lg:grid-cols-[1.6fr_1fr]">
        <SplitTitle text={title} className="display" delay={0.1} />
        {(intro || children) && (
          <motion.div
            className="max-w-md border-l-2 border-gold pl-5 lg:mb-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
          >
            {intro && <p className="text-lg text-ink-soft">{intro}</p>}
            {children}
          </motion.div>
        )}
      </div>
    </header>
  );
}
