/**
 * <Glass>: superfície de "vidro líquido".
 *
 *   <Glass variant="panel">…</Glass>                       cartão/painel
 *   <Glass as={Link} to="/x" variant="tinted" interactive>  botão de vidro
 *
 * Variantes:
 *   panel  – vidro fosco claro para textos (legibilidade em primeiro lugar)
 *   bar    – barras (header/rodapé)
 *   clear  – vidro transparente (botões secundários)
 *   tinted – vidro verde-sálvia (ação principal)
 *   gold   – vidro dourado
 *   frost  – pílula branca fosca (seletores)
 */
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { displacementMap } from './displacementMap';
import { prefersReducedMotion, supportsRefraction } from './support';

export type GlassVariant = 'panel' | 'bar' | 'clear' | 'tinted' | 'gold' | 'frost';

/** Parâmetros ópticos por variante (valores de referência do liquidglass.onemorethink.dev, adaptados) */
const OPTICS: Record<GlassVariant, { refraction: number; dispersion: number; blur: number; bevel: number }> = {
  panel: { refraction: 34, dispersion: 0.06, blur: 14, bevel: 22 },
  bar: { refraction: 26, dispersion: 0.05, blur: 12, bevel: 16 },
  clear: { refraction: 30, dispersion: 0.08, blur: 2.5, bevel: 0.42 },
  tinted: { refraction: 26, dispersion: 0.06, blur: 4, bevel: 0.42 },
  gold: { refraction: 26, dispersion: 0.06, blur: 4, bevel: 0.42 },
  frost: { refraction: 12, dispersion: 0.03, blur: 8, bevel: 0.42 },
};

type GlassProps<E extends ElementType> = {
  as?: E;
  variant?: GlassVariant;
  /** Reage ao ponteiro (inchar, apertar, "puxar") — para botões e links */
  interactive?: boolean;
  ref?: Ref<HTMLElement>;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  onPointerMove?: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (e: PointerEvent<HTMLElement>) => void;
} & Omit<ComponentPropsWithoutRef<E>, 'as' | 'className' | 'style' | 'children' | 'onPointerMove' | 'onPointerLeave'>;

export function Glass<E extends ElementType = 'div'>({
  as,
  variant = 'panel',
  interactive = false,
  className = '',
  style,
  children,
  ref: externalRef,
  onPointerMove,
  onPointerLeave,
  ...rest
}: GlassProps<E>) {
  const Tag: ElementType = as ?? 'div';
  const localRef = useRef<HTMLElement | null>(null);
  const rawId = useId();
  const filterId = `glass${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const [size, setSize] = useState<{ w: number; h: number; r: number } | null>(null);
  const refract = useRefractionEnabled();

  // Mede o elemento (e o raio da borda) para desenhar a lente do tamanho certo
  useLayoutEffect(() => {
    const el = localRef.current;
    if (!el || !refract) return;
    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      setSize((s) => (s && Math.abs(s.w - w) < 1 && Math.abs(s.h - h) < 1 && s.r === r ? s : { w, h, r }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [refract]);

  const optics = OPTICS[variant];
  const bevel = size ? (optics.bevel < 1 ? Math.max(6, size.h * optics.bevel) : Math.min(optics.bevel, size.r * 0.9 + 6)) : 0;
  const map = size ? displacementMap(size.w, size.h, size.r, bevel) : null;

  const mergedStyle: CSSProperties = { ...style };
  if (map) {
    mergedStyle.backdropFilter = `url(#${filterId})`;
    (mergedStyle as Record<string, string>).WebkitBackdropFilter = `url(#${filterId})`;
  }

  // Luz que segue o ponteiro + leve "puxão" do botão (como uma gota)
  const handleMove = (e: PointerEvent<HTMLElement>) => {
    const el = localRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      if (interactive && !prefersReducedMotion() && e.pointerType === 'mouse') {
        el.style.setProperty('--pull-x', `${((x - 0.5) * 6).toFixed(2)}px`);
        el.style.setProperty('--pull-y', `${((y - 0.5) * 4).toFixed(2)}px`);
      }
    }
    onPointerMove?.(e);
  };
  const handleLeave = (e: PointerEvent<HTMLElement>) => {
    localRef.current?.style.setProperty('--pull-x', '0px');
    localRef.current?.style.setProperty('--pull-y', '0px');
    onPointerLeave?.(e);
  };

  const setRef = (el: HTMLElement | null) => {
    localRef.current = el;
    if (typeof externalRef === 'function') externalRef(el);
    else if (externalRef) (externalRef as { current: HTMLElement | null }).current = el;
  };

  return (
    <Tag
      ref={setRef}
      className={`glass glass-${variant} ${interactive ? 'glass-interactive' : ''} ${className}`}
      style={mergedStyle}
      data-refract={map ? '' : undefined}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {map && size && <GlassFilter id={filterId} map={map} w={size.w} h={size.h} {...optics} />}
      {children}
    </Tag>
  );
}

/** Filtro SVG: desfoque → refração por canal (dispersão cromática) → saturação */
function GlassFilter({ id, map, w, h, refraction, dispersion, blur }: { id: string; map: string; w: number; h: number } & (typeof OPTICS)['panel']) {
  const channel = (c: 0 | 1 | 2) => {
    const row = [0, 0, 0, 0, 0];
    const rows = [0, 1, 2].map((i) => (i === c ? [...row.slice(0, i), 1, ...row.slice(i + 1)] : row).join(' '));
    return `${rows.join('  ')}  0 0 0 1 0`;
  };
  const scales = [refraction * (1 + dispersion), refraction, refraction * (1 - dispersion)];
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
      <filter
        id={id}
        x="0"
        y="0"
        width={w}
        height={h}
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blur" />
        <feImage href={map} x="0" y="0" width={w} height={h} preserveAspectRatio="none" result="map" />
        {scales.map((s, i) => (
          <feDisplacementMap key={`d${i}`} in="blur" in2="map" scale={s} xChannelSelector="R" yChannelSelector="G" result={`d${i}`} />
        ))}
        {[0, 1, 2].map((i) => (
          <feColorMatrix key={`c${i}`} in={`d${i}`} type="matrix" values={channel(i as 0 | 1 | 2)} result={`c${i}`} />
        ))}
        <feBlend in="c0" in2="c1" mode="screen" result="rg" />
        <feBlend in="rg" in2="c2" mode="screen" result="rgb" />
        <feColorMatrix in="rgb" type="saturate" values="1.45" />
      </filter>
    </svg>
  );
}

function useRefractionEnabled() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(supportsRefraction()), []);
  return on;
}
