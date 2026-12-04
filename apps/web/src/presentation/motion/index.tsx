/**
 * Peças de movimento reutilizáveis (motion.dev).
 * Só animam transform e opacity → rodam na GPU, a 60 fps no celular.
 * O <MotionConfig reducedMotion="user"> no Layout respeita "reduzir movimento".
 */
import { useEffect, useRef, type ElementType, type ReactNode } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import type { Stat, Lang } from '../../domain/types';
import { formatStat } from '../utils/format';

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Sobe e aparece quando entra na tela */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = 'div',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'section' | 'li' | 'article' | 'figure' | 'header' | 'p';
}) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </M>
  );
}

/**
 * Título que entra palavra por palavra (cada palavra sobe de dentro de uma
 * "janela"). Leitores de tela recebem o texto inteiro de uma vez.
 * Trechos entre *asteriscos* ficam em itálico.
 */
export function SplitTitle({
  text,
  as: Tag = 'h1',
  className = '',
  delay = 0,
  onView = false,
  id,
}: {
  id?: string;
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  /** anima ao entrar na tela (em vez de ao montar) */
  onView?: boolean;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  let italic = false;
  const trigger = onView
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } }
    : { initial: 'hidden', animate: 'show' };

  return (
    <Tag id={id} className={className} aria-label={text.replaceAll('*', '')}>
      <motion.span aria-hidden="true" className="inline" {...trigger} transition={{ staggerChildren: 0.06, delayChildren: delay }}>
        {words.map((w, i) => {
          const starts = w.startsWith('*');
          const ends = w.endsWith('*');
          if (starts) italic = true;
          const clean = w.replaceAll('*', '');
          const isItalic = italic;
          if (ends) italic = false;
          return (
            <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom -mb-[0.12em]">
              <motion.span
                className="inline-block will-change-transform"
                variants={{ hidden: { y: '105%', rotate: 4 }, show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: EASE } } }}
              >
                {isItalic ? <em>{clean}</em> : clean}
              </motion.span>
              {i < words.length - 1 && ' '}
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}

/** Número que conta até o valor quando aparece na tela */
export function CountUp({ stat, lang, className }: { stat: Stat; lang: Lang; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const final = formatStat(stat, lang);

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduce) return;
    const controls = animate(0, stat.value, {
      duration: 1.8,
      ease: EASE,
      onUpdate: (v) => {
        el.textContent = formatStat({ ...stat, value: Math.round(v) }, lang);
      },
    });
    return () => controls.stop();
  }, [inView, reduce, stat, lang]);

  return (
    <span className={className}>
      <span className="sr-only">{final}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {reduce ? final : formatStat({ ...stat, value: 0 }, lang)}
      </span>
    </span>
  );
}

/** Faixa de palavras correndo (pausa no hover; parada com "reduzir movimento") */
export function Marquee({ items, className = '', duration = 38 }: { items: string[]; className?: string; duration?: number }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" data-copy={hidden || undefined}>
      {items.map((it, i) => (
        <li key={i} className="flex items-center whitespace-nowrap">
          <span className="px-6">{it}</span>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0 text-mango">
            <path fill="currentColor" d="M12 2c.6 4.8 2.2 7.4 10 10-7.8 2.6-9.4 5.2-10 10-.6-4.8-2.2-7.4-10-10 7.8-2.6 9.4-5.2 10-10z" />
          </svg>
        </li>
      ))}
    </ul>
  );
  return (
    <div aria-hidden="true" className={`marquee overflow-hidden ${className}`} style={{ ['--marquee-duration' as string]: `${duration}s` }}>
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
