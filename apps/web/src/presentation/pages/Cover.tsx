import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { site } from '../../config/site';
import { Divider, LeafBranch } from '../components/Ornaments';
import { ArrowIcon } from '../components/Icons';
import { usePageMeta } from '../hooks/usePageMeta';
import { Glass } from '../glass/Glass';

/** Capa (/): a foto da Instituição em destaque, com um cartão de vidro */
export default function Cover() {
  const { t } = useTranslation();
  usePageMeta();

  return (
    <section className="relative flex min-h-[calc(100dvh-76px)] items-center justify-center px-4 py-12 sm:min-h-[calc(100dvh-92px)]">
      {/* A foto (fundo fixo do Layout) descrita para leitores de tela */}
      <p className="sr-only">{t('cover.illustrationAlt')}</p>

      <Glass variant="panel" className="w-full max-w-lg rounded-[40px] px-6 py-10 text-center sm:px-10">
        <LeafBranch className="pointer-events-none absolute -left-6 -top-6 w-28 sm:w-36" />
        <LeafBranch flip className="pointer-events-none absolute -right-6 -top-6 w-28 sm:w-36" />
        <p className="text-lg font-bold uppercase tracking-[0.2em] text-gold-dark">{t('cover.welcome')}</p>
        <h1 className="mt-3 text-5xl sm:text-6xl">{t('siteName')}</h1>
        <Divider className="my-5" />
        <p className="font-serif text-2xl italic text-ink-soft">{t('cover.tagline')}</p>
        <Glass as={Link} to="/inicio" variant="tinted" interactive className="btn mt-8 px-10 text-xl">
          {t('cover.enter')}
          <ArrowIcon />
        </Glass>
      </Glass>

      {/* Fotinho de vovó Ana no cantinho, numa lente de vidro */}
      <figure className="absolute bottom-4 left-4 sm:bottom-8 sm:left-8">
        <Glass variant="clear" className="rounded-full p-1.5">
          <img
            src={site.anaPhoto}
            alt={t('cover.photoAlt')}
            width={120}
            height={120}
            className="h-20 w-20 rounded-full border-2 border-gold object-cover sm:h-28 sm:w-28"
          />
        </Glass>
      </figure>
    </section>
  );
}
