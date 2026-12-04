import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { usePageMeta } from '../hooks/usePageMeta';
import { ArrowIcon } from '../icons';
import { SplitTitle, EASE } from '../motion';

const MotionLink = motion.create(Link);

export default function NotFound() {
  const { t } = useTranslation();
  usePageMeta(t('notFound.title'));
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-8">
      <motion.p
        aria-hidden="true"
        className="font-display text-[34vw] italic leading-[0.8] tracking-[-0.06em] text-gold sm:text-[16rem]"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE }}
      >
        404
      </motion.p>
      <SplitTitle text={t('notFound.title')} className="h-section mt-6" delay={0.2} />
      <p className="mt-4 max-w-md text-lg text-ink-soft">{t('notFound.text')}</p>
      <MotionLink to="/inicio" className="btn btn-primary mt-8" initial="rest" whileHover="hover" whileFocus="hover">
        {t('notFound.back')}
        <ArrowIcon />
      </MotionLink>
    </div>
  );
}
