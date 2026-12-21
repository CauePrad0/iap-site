import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useInView, useReducedMotion } from 'motion/react';
import type { WorkPhoto } from '../../domain/types';
import { useLang } from '../hooks/useContent';
import { ArrowIcon } from '../icons';

const INTERVAL_MS = 5000;
const SWIPE_PX = 40;

/**
 * Carrossel de fotos que passa sozinho, em círculo. Todas aparecem no mesmo
 * quadro (quadrado; `focus` diz qual parte da foto manter).
 *
 * Só anda quando está na tela, e para quando a pessoa usa as setas,
 * arrasta o dedo ou põe o foco do teclado dentro. Com "reduzir movimento" não anda
 * sozinho.
 */
export default function PhotoCarousel({ photos, title }: { photos: WorkPhoto[]; title: string }) {
  const { t } = useTranslation();
  const lang = useLang();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const near = useInView(ref, { once: true, margin: '400px 0px' });
  const inView = useInView(ref, { amount: 0.4 });
  // `last` e `step`: qual foto está saindo e para que lado
  const [{ index, last, step }, setSlide] = useState({ index: 0, last: -1, step: 1 });
  const [manual, setManual] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchX = useRef<number | null>(null);

  const count = photos.length;
  const auto = count > 1 && !reduce && !manual;
  const running = auto && inView && !focused;
  const go = (dir: 1 | -1) => setSlide((s) => ({ index: (s.index + dir + count) % count, last: s.index, step: dir }));

  /** A pessoa trocou a foto (setas ou dedo): daí em diante ela é quem passa */
  const pick = (dir: 1 | -1) => {
    setManual(true);
    go(dir);
  };

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => go(1), INTERVAL_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, index, count]);

  return (
    <section
      ref={ref}
      aria-roledescription={t('works.carousel.role')}
      aria-label={t('works.carousel.label', { title })}
      onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
    >
      <div
        className="relative aspect-square touch-pan-y overflow-hidden rounded-[26px] bg-cream"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]!.clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null || count < 2) return;
          const dx = e.changedTouches[0]!.clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > SWIPE_PX) pick(dx < 0 ? 1 : -1);
        }}
      >
        {photos.map((p, i) => {
          const landscape = p.width > p.height;
          return (
            <div
              key={p.src}
              aria-hidden={i !== index}
              className={`absolute inset-0 ${
                i === index ? (last >= 0 && !reduce ? 'slide-in' : '') : i === last && !reduce ? 'slide-out' : 'invisible'
              }`}
              style={{ '--slide-from': `${step * 100}%` } as CSSProperties}
            >
              {near && (
                <img
                  src={p.src}
                  srcSet={`${p.small} ${landscape ? 640 : 480}w, ${p.src} ${p.width}w`}
                  sizes={landscape ? '(min-width: 768px) 55vw, 110vw' : '(min-width: 768px) 42vw, 82vw'}
                  width={p.width}
                  height={p.height}
                  alt={p.alt[lang]}
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover"
                  style={{ objectPosition: p.focus }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Legendas empilhadas: a altura não muda de uma foto para outra */}
      <div className="mt-3 grid" aria-live={running ? 'off' : 'polite'}>
        {photos.map((p, i) => (
          <p
            key={p.src}
            aria-hidden={i !== index}
            className={`col-start-1 row-start-1 text-lg leading-snug text-ink-soft transition-opacity duration-500 ${i === index ? 'opacity-100' : 'opacity-0'}`}
          >
            {p.caption[lang]}
          </p>
        ))}
      </div>

      {count > 1 && (
        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="flex gap-2">
            <span className="sr-only">{t('works.carousel.position', { current: index + 1, total: count })}</span>
            {photos.map((p, i) => (
              <span
                key={p.src}
                aria-hidden="true"
                className={`h-2.5 rounded-full transition-[width,background-color] duration-500 ${i === index ? 'w-7 bg-terracotta' : 'w-2.5 bg-gold/50'}`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <Control label={t('works.carousel.previous')} onClick={() => pick(-1)}>
              <ArrowIcon size={20} style={{ rotate: 180 }} />
            </Control>
            <Control label={t('works.carousel.next')} onClick={() => pick(1)}>
              <ArrowIcon size={20} />
            </Control>
          </div>
        </div>
      )}
    </section>
  );
}

function Control({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-peach-light text-forest transition-colors hover:bg-peach"
    >
      {children}
    </button>
  );
}
