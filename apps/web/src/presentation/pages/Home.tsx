import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { site } from '../../config/site';
import { useContent } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import PageHeading from '../components/PageHeading';
import StatsBox from '../components/StatsBox';
import { ArrowIcon, BasketIcon, HeartIcon, QuoteIcon } from '../components/Icons';
import { LeafBranch } from '../components/Ornaments';
import { Glass } from '../glass/Glass';

const CARDS = [
  { to: '/obras', key: 'works', Icon: BasketIcon },
  { to: '/depoimentos', key: 'testimonials', Icon: QuoteIcon },
  { to: '/contribuir', key: 'contribute', Icon: HeartIcon },
] as const;

/** Página Inicial (/inicio) */
export default function Home() {
  const { t } = useTranslation();
  const content = useContent();
  usePageMeta(t('nav.home'));

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <PageHeading title={t('home.title')} />

      <Glass as="section" variant="panel" className="mx-auto max-w-3xl rounded-[32px] px-6 py-8 text-center sm:px-10">
        <div className="prose-iap">
          {content.home.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <Glass as={Link} to="/historia" variant="clear" interactive className="btn mt-2">
          {t('home.historyButton')}
          <ArrowIcon />
        </Glass>
      </Glass>

      <div className="mt-10">
        <StatsBox title={t('home.impactTitle')} stats={site.impactNumbers} />
      </div>

      <section aria-labelledby="cards-title" className="mt-12">
        <Glass variant="bar" className="mx-auto w-fit rounded-full px-8 py-3">
          <h2 id="cards-title" className="text-center text-3xl sm:text-4xl">
            {t('home.cardsTitle')}
          </h2>
        </Glass>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {CARDS.map(({ to, key, Icon }) => (
            <li key={key}>
              <Glass
                as={Link}
                to={to}
                variant="panel"
                interactive
                className="flex h-full flex-col items-center overflow-hidden rounded-[32px] px-6 py-10 text-center"
              >
                <LeafBranch className="pointer-events-none absolute -right-8 -top-3 w-28 opacity-60" flip />
                <Glass variant="frost" className="flex h-20 w-20 items-center justify-center rounded-full text-sage-dark">
                  <Icon width={40} height={40} />
                </Glass>
                <span className="mt-5 font-serif text-3xl font-semibold text-sage-dark">{t(`home.cards.${key}.title`)}</span>
                <span className="mt-2 text-lg text-ink-soft">{t(`home.cards.${key}.text`)}</span>
                <span className="mt-5 inline-flex items-center gap-1 font-bold text-sage" aria-hidden="true">
                  <ArrowIcon />
                </span>
              </Glass>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
