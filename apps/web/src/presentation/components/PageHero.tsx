import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { SplitTitle, EASE } from '../motion';
import { HeartIcon } from '../icons';
import { Blob, Squiggle } from './Doodles';

/**
 * Abertura das páginas internas: etiqueta com coraçãozinho, título grande
 * e acolhedor, um sublinhado feito à mão e a introdução logo abaixo.
 */
export default function PageHero({
  label,
  title,
  intro,
  children,
}: {
  /** mantido por compatibilidade; não é mais exibido */
  index?: string;
  label: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-8 sm:pb-14 sm:pt-16">
      <Blob variant={1} className="pointer-events-none absolute -right-24 -top-10 -z-10 h-72 w-72 text-peach-light sm:h-96 sm:w-96" />
      <motion.p className="tag" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
        <HeartIcon size={18} />
        {label}
      </motion.p>
      <SplitTitle text={title} className="display mt-5 max-w-[16ch]" delay={0.1} />
      <Squiggle className="mt-3 h-4 w-44 text-gold" />
      {(intro || children) && (
        <motion.div
          className="mt-6 max-w-2xl"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
        >
          {intro && <p className="text-xl leading-relaxed text-ink-soft">{intro}</p>}
          {children}
        </motion.div>
      )}
    </header>
  );
}
