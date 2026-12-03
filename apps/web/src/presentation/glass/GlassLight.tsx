import { useEffect } from 'react';
import { prefersReducedMotion } from './support';

/**
 * Fonte de luz global: o brilho da borda de todos os vidros se inclina
 * na direção do ponteiro (como no liquidglass.onemorethink.dev).
 * Define --glass-light (ângulo CSS) no <html>.
 */
export function GlassLight() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let frame = 0;
    let last = '';
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const dx = e.clientX - window.innerWidth / 2;
        const dy = e.clientY - window.innerHeight / 2;
        // direção do gradiente: do lado do ponteiro para o lado oposto (meio grau de precisão)
        const deg = Math.round(((Math.atan2(-dx, dy) * 180) / Math.PI) * 2) / 2;
        const value = `${deg}deg`;
        if (value !== last) document.documentElement.style.setProperty('--glass-light', (last = value));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
