/**
 * Ícones animados no estilo dos "animated state icons" do 21st.dev:
 * traço fino e arredondado, desenhados com motion e com estados que se
 * transformam (menu ↔ fechar, copiar ↔ copiado) ou reagem ao hover do pai.
 *
 * Reação ao hover: o elemento pai usa  initial="rest" whileHover="hover"
 * (e whileFocus="hover") — os ícones dentro herdam as variantes.
 * Com "reduzir movimento" ligado, o <MotionConfig reducedMotion="user">
 * desliga os deslocamentos e mantém só as trocas de opacidade.
 *
 * Todos são decorativos (aria-hidden): o texto ao lado dá o significado.
 */
import type { ReactNode } from 'react';
import { motion, type SVGMotionProps, type Transition, type Variants } from 'motion/react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type P = Omit<SVGMotionProps<SVGSVGElement>, 'children'> & { size?: number };

const spring: Transition = { type: 'spring', stiffness: 420, damping: 28 };
const draw: Transition = { pathLength: { duration: 0.45, ease: EASE_OUT }, opacity: { duration: 0.1 } };

function Svg({ size = 24, children, ...p }: P & { children: ReactNode }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...p}
    >
      {children}
    </motion.svg>
  );
}

/* ------------------------------------------------------------------ */
/* Estados                                                             */
/* ------------------------------------------------------------------ */

/** Três linhas que viram um X */
export function MenuIcon({ open, ...p }: P & { open: boolean }) {
  const s = open ? 'open' : 'closed';
  return (
    <Svg {...p}>
      <motion.path d="M4 7h16" animate={s} variants={{ closed: { rotate: 0, y: 0 }, open: { rotate: 45, y: 5 } }} transition={spring} style={{ originX: '50%', originY: '50%' }} />
      <motion.path d="M4 12h16" animate={s} variants={{ closed: { opacity: 1, scaleX: 1 }, open: { opacity: 0, scaleX: 0.2 } }} transition={{ duration: 0.2 }} />
      <motion.path d="M4 17h16" animate={s} variants={{ closed: { rotate: 0, y: 0 }, open: { rotate: -45, y: -5 } }} transition={spring} style={{ originX: '50%', originY: '50%' }} />
    </Svg>
  );
}

/** Copiar → copiado (as folhas somem e o "check" é desenhado) */
export function CopyIcon({ copied, ...p }: P & { copied: boolean }) {
  return (
    <Svg {...p}>
      <motion.g animate={{ opacity: copied ? 0 : 1, scale: copied ? 0.6 : 1 }} transition={spring} style={{ originX: '50%', originY: '50%' }}>
        <rect x="8" y="8" width="12" height="12" rx="2.5" />
        <path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" />
      </motion.g>
      <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={false} animate={{ pathLength: copied ? 1 : 0, opacity: copied ? 1 : 0 }} transition={draw} strokeWidth={2} />
    </Svg>
  );
}

/** Check que se desenha ao aparecer */
export function CheckIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT }} strokeWidth={2} />
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Reagem ao hover do pai                                              */
/* ------------------------------------------------------------------ */

/** Globo (idiomas) que gira um pouquinho no hover */
export function GlobeIcon(p: P) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5" />
      <motion.g variants={{ rest: { x: 0 }, hover: { x: [0, 2.5, 0], transition: { duration: 0.6 } } }}>
        <path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z" />
      </motion.g>
    </Svg>
  );
}

/** Seta que "passa" e volta pelo outro lado */
export function ArrowIcon(p: P) {
  return (
    <Svg {...p} style={{ overflow: 'hidden', ...p.style }}>
      <motion.g variants={{ rest: { x: 0 }, hover: { x: [0, 26, -26, 0], transition: { duration: 0.55, times: [0, 0.45, 0.46, 1], ease: 'easeInOut' } } }}>
        <path d="M4 12h15M13 6l6 6-6 6" />
      </motion.g>
    </Svg>
  );
}

/** Seta para baixo que "pinga" (indica rolar) */
export function ArrowDownIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.g animate={{ y: [0, 4, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M12 4v15M6 13l6 6 6-6" />
      </motion.g>
    </Svg>
  );
}

/** Seta diagonal (links externos / cartões) */
export function ArrowUpRightIcon(p: P) {
  return (
    <Svg {...p} style={{ overflow: 'hidden', ...p.style }}>
      <motion.g variants={{ rest: { x: 0, y: 0 }, hover: { x: [0, 18, -18, 0], y: [0, -18, 18, 0], transition: { duration: 0.6, times: [0, 0.45, 0.46, 1] } } }}>
        <path d="M7 17L17 7M8 7h9v9" />
      </motion.g>
    </Svg>
  );
}

/** Coração que bate */
export function HeartIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.path
        d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z"
        variants={{ rest: { scale: 1 }, hover: { scale: [1, 1.18, 1, 1.12, 1], transition: { duration: 0.9 } } }}
        style={{ originX: '50%', originY: '55%' }}
      />
    </Svg>
  );
}

/** Envelope cuja aba abre */
export function MailIcon(p: P) {
  return (
    <Svg {...p}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      {/* Números sempre separados por espaço: o motion interpola o texto do caminho */}
      <motion.path variants={{ rest: { d: 'M 3.5 7.5 l 8.5 6 l 8.5 -6' }, hover: { d: 'M 3.5 7.5 l 8.5 -5 l 8.5 5' } }} transition={spring} />
    </Svg>
  );
}

/** Aspas que balançam */
export function QuoteIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.g variants={{ rest: { rotate: 0 }, hover: { rotate: [0, -10, 8, 0], transition: { duration: 0.6 } } }} style={{ originX: '50%', originY: '50%' }}>
        <path d="M10 7H6.5A1.5 1.5 0 0 0 5 8.5V12h4.5v.5C9.5 14.5 8 16 6 16.5M19 7h-3.5A1.5 1.5 0 0 0 14 8.5V12h4.5v.5c0 2-1.5 3.5-3.5 4" />
      </motion.g>
    </Svg>
  );
}

/** Cesta que pula */
export function BasketIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.g variants={{ rest: { y: 0 }, hover: { y: [0, -3, 0, -1.5, 0], transition: { duration: 0.6 } } }}>
        <path d="M3 10h18l-2 9.5a1.5 1.5 0 0 1-1.5 1.2h-11A1.5 1.5 0 0 1 5 19.5z" />
        <path d="M9 14v3.5M12 14v3.5M15 14v3.5" />
      </motion.g>
      <motion.path d="M7.5 10l4-6M16.5 10l-4-6" variants={{ rest: { pathLength: 1 }, hover: { pathLength: [1, 0.4, 1], transition: { duration: 0.6 } } }} />
    </Svg>
  );
}

/** Mãos que acenam */
export function HandsIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.path
        d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v5M13 10V6a1.5 1.5 0 0 1 3 0v6M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L4 15a1.5 1.5 0 0 1 2.4-1.8L7 14"
        variants={{ rest: { rotate: 0 }, hover: { rotate: [0, 12, -8, 10, 0], transition: { duration: 0.8 } } }}
        style={{ originX: '50%', originY: '90%' }}
      />
    </Svg>
  );
}

/** Livro que abre */
export function BookIcon(p: P) {
  return (
    <Svg {...p}>
      <path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13" />
      <motion.path d="M12 6.5C13.6 5.3 15.8 5 18 5.2" variants={{ rest: { opacity: 0, x: 0 }, hover: { opacity: [0, 1, 0], x: [0, -6], transition: { duration: 0.7 } } }} />
    </Svg>
  );
}

/** Biscoito que gira */
export function CookieIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.g variants={{ rest: { rotate: 0 }, hover: { rotate: 90, transition: spring } }} style={{ originX: '50%', originY: '50%' }}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M9 9h.01M14.5 8h.01M15 13.5h.01M9 14h.01M12 16.5h.01" strokeWidth={2.6} />
      </motion.g>
    </Svg>
  );
}

/** Coxa de carne (obra de distribuição de carne) */
export function MeatIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.g variants={{ rest: { rotate: 0 }, hover: { rotate: [0, -12, 6, 0], transition: { duration: 0.6 } } }} style={{ originX: '30%', originY: '70%' }}>
        <path d="M14.5 4.5a5 5 0 0 1 5 5c0 3.8-4.6 6.6-7.6 5.4L9 17.8a2 2 0 1 1-2.3 2.3 2 2 0 1 1-2.3-2.3 2 2 0 1 1 2.3-2.3L9.1 12C8 9 10.7 4.5 14.5 4.5z" />
        <path d="M14 8.5c1 0 2 .8 2 2" />
      </motion.g>
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Redes sociais: o contorno se redesenha no hover                     */
/* ------------------------------------------------------------------ */
const redraw: Variants = { rest: { pathLength: 1 }, hover: { pathLength: [0, 1], transition: { duration: 0.6, ease: EASE_OUT } } };

export function InstagramIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.rect x="3" y="3" width="18" height="18" rx="5" variants={redraw} />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" strokeWidth={2.6} />
    </Svg>
  );
}
export function FacebookIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" variants={redraw} />
    </Svg>
  );
}
export function YoutubeIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.rect x="2.5" y="5.5" width="19" height="13" rx="4" variants={redraw} />
      <path d="M10 9.5v5l4.5-2.5z" />
    </Svg>
  );
}
export function WhatsappIcon(p: P) {
  return (
    <Svg {...p}>
      <motion.path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1z" variants={redraw} />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z" />
    </Svg>
  );
}

/** Ícone por nome (usado em works.json → "icon") */
export function NamedIcon({ name, ...p }: { name?: string } & P) {
  switch (name) {
    case 'cookie':
      return <CookieIcon {...p} />;
    case 'book':
      return <BookIcon {...p} />;
    case 'hands':
      return <HandsIcon {...p} />;
    case 'heart':
      return <HeartIcon {...p} />;
    case 'meat':
      return <MeatIcon {...p} />;
    default:
      return <BasketIcon {...p} />;
  }
}
