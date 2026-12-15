/**
 * Rabiscos feitos "à mão": sublinhado, coração, folhinha e manchas macias.
 * Os traços se desenham quando aparecem na tela (só decoração: aria-hidden).
 */
import { motion } from 'motion/react';

const drawIn = (delay = 0) => ({
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { pathLength: { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] as const }, opacity: { duration: 0.2, delay } },
});

/** Sublinhado ondulado, como uma caneta passando embaixo do título */
export function Squiggle({ className = '', delay = 0.4 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 220 18" fill="none" aria-hidden="true" className={className}>
      <motion.path
        d="M3 11c18-7 30 6 48 1s28-9 46-2 30 7 48 0 30-7 48-1 18 4 24 2"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        {...drawIn(delay)}
      />
    </svg>
  );
}

/** Coraçãozinho desenhado */
export function HeartDoodle({ className = '', delay = 0.2 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 48 44" fill="none" aria-hidden="true" className={className}>
      <motion.path
        d="M24 39C14 32 5 25 5 15.5 5 9.5 9.6 5 15.2 5c3.8 0 6.8 2 8.8 5 2-3 5-5 8.8-5C38.4 5 43 9.5 43 15.5 43 25 34 32 24 39z"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...drawIn(delay)}
      />
    </svg>
  );
}

/** Raminho de folhas */
export function LeafDoodle({ className = '', delay = 0.2 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <motion.path d="M10 56C22 40 34 26 54 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" {...drawIn(delay)} />
      <motion.path d="M22 42c-8-2-12-9-11-17 8 1 13 7 11 17zM32 31c-2-8 2-15 9-18 3 7 0 15-9 18zM34 30c7-4 15-3 19 3-7 5-15 4-19-3z" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" {...drawIn(delay + 0.3)} />
    </svg>
  );
}

/** Mancha macia (como papel recortado) para ficar atrás de fotos e ícones */
export function Blob({ className = '', variant = 0 }: { className?: string; variant?: 0 | 1 | 2 }) {
  const d = [
    'M62.6 9.7c14.5 6.6 29.8 18.9 31.8 34 2 15.2-9.4 33.1-24.4 42.6-15 9.4-33.6 10.3-47 2.3C9.6 80.6 1.4 63.8 2.2 47.3 3 30.9 12.8 14.9 26.4 8.3c13.6-6.7 21.7-5.2 36.2 1.4z',
    'M70.4 13.1c11.4 8.3 22.6 21.5 21.4 35.6-1.2 14.2-14.8 29.3-30.8 36.1-16 6.8-34.5 5.3-45.4-4.8C4.7 69.9 1.4 50.5 6.6 35.4 11.8 20.3 25.5 9.4 39.8 5.7c14.3-3.7 19.2-.9 30.6 7.4z',
    'M57.4 6.5c15.6 3.4 31.7 14.3 35.2 28.6 3.5 14.3-5.6 32-19.6 43.4-14 11.4-32.9 16.5-46.1 9.6C13.7 81.2 6.2 62.3 5 45.6 3.8 28.9 8.9 14.4 19.6 8.2c10.7-6.3 22.2-5.1 37.8-1.7z',
  ][variant];
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} preserveAspectRatio="none">
      <path d={d} fill="currentColor" />
    </svg>
  );
}
