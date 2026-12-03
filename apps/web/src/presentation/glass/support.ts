/**
 * A refração real (filtro SVG dentro de backdrop-filter) só funciona em
 * navegadores Chromium no computador e no Android. Nos demais (Safari,
 * Firefox, iPhone) o vidro continua bonito, só que "fosco" (blur + brilho).
 */
let cached: boolean | null = null;

export function supportsRefraction(): boolean {
  if (cached !== null) return cached;
  if (typeof window === 'undefined' || typeof CSS === 'undefined') return (cached = false);
  const ua = navigator.userAgent;
  const chromium = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/CriOS|FxiOS|iPhone|iPad/.test(ua);
  const reducedTransparency = window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches;
  cached = chromium && !reducedTransparency && CSS.supports('backdrop-filter', 'url(#x)');
  return cached;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
