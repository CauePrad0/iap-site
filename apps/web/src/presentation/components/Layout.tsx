import { useEffect } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import Header from './Header';
import Footer from './Footer';
import { EASE } from '../motion';

/**
 * Moldura de todas as páginas: textura de papel, header, transição entre
 * páginas (cortina suave) e barra de progresso de leitura no topo.
 */
export default function Layout({ showFooter = true, overlayHeader = false }: { showFooter?: boolean; overlayHeader?: boolean }) {
  const { pathname, hash } = useLocation();
  const outlet = useOutlet();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  // Ao trocar de página, volta ao topo (exceto quando há uma âncora #)
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="grain relative flex min-h-dvh flex-col overflow-x-clip">
        {!overlayHeader && <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-1 origin-left rounded-r-full bg-gold" style={{ scaleX: progress }} />}
        <Header overlay={overlayHeader} />
        <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.25, ease: 'easeIn' } }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
        {showFooter && <Footer />}
      </div>
    </MotionConfig>
  );
}
