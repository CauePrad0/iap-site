import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { EASE } from '../motion';

const VIDEO_SRC = '/videos/entrada.mp4';
const POSTER_SRC = '/videos/entrada-poster.jpg';
const SEEN_KEY = 'iap-intro-vista';

/** O vídeo de abertura toca só na primeira visita (por aparelho) e nunca para quem pede menos movimento */
export function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return localStorage.getItem(SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* navegação privada sem storage: tudo bem, só toca de novo */
  }
}

/**
 * Vídeo de abertura em tela cheia. Começa sem som (regra dos navegadores
 * para tocar sozinho), tem botão de som e "Pular" sempre visível. Ao terminar,
 * pular ou falhar (ex.: iPhone em economia de bateria), chama `onDone`.
 */
export default function IntroVideo({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  const finish = () => {
    markSeen();
    onDone();
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t('intro.label')}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-5 bg-paper px-3"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <div className="relative w-full max-w-[min(100%,calc((100dvh-9rem)*16/9))] overflow-hidden rounded-[28px] bg-white shadow-[0_30px_60px_-30px_rgb(110_80_50/0.6)]">
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          poster={POSTER_SRC}
          width={1280}
          height={720}
          muted
          playsInline
          preload="auto"
          aria-describedby="intro-desc"
          className="block aspect-video h-auto w-full"
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) setProgress(v.currentTime / v.duration);
          }}
          onEnded={finish}
          onError={finish}
        />
        <p id="intro-desc" className="sr-only">{t('intro.description')}</p>
        {/* Barrinha de progresso */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-white/40">
          <div className="h-full bg-terracotta transition-[width] duration-300 ease-linear" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      <div className="flex w-full max-w-[min(100%,calc((100dvh-9rem)*16/9))] items-center justify-between gap-3">
        <button type="button" onClick={toggleSound} className="btn btn-ghost px-5" aria-pressed={!muted}>
          <SoundIcon muted={muted} />
          {muted ? t('intro.soundOn') : t('intro.soundOff')}
        </button>
        <button type="button" onClick={finish} className="btn btn-light px-6">
          {t('intro.skip')}
        </button>
      </div>
    </motion.div>
  );
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
      {muted ? (
        <path d="m22 9-6 6m0-6 6 6" />
      ) : (
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
      )}
    </svg>
  );
}
