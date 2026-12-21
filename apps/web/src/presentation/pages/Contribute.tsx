import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { site } from '../../config/site';
import { useLang } from '../hooks/useContent';
import { mailto } from '../utils/mailto';
import { usePageMeta } from '../hooks/usePageMeta';
import PageHero from '../components/PageHero';
import RecurringContributionForm from '../components/RecurringContributionForm';
import ContributionJourney from '../components/ContributionJourney';
import Grainient from '../effects/Grainient';
import { CopyIcon, HeartIcon, MailIcon } from '../icons';
import { Reveal } from '../motion';

/** Contribuir (/contribuir): só exibe as informações; não há pagamento no site */
export default function Contribute() {
  const { t } = useTranslation();
  const lang = useLang();
  usePageMeta(t('contribute.title'));

  return (
    <div>
      <PageHero index="05" label={t('nav.contribute')} title={t('contribute.title')} intro={t('contribute.intro')} />

      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
          {/* PIX */}
          <Reveal className="sheet px-6 py-8 sm:px-10 sm:py-12">
            <section aria-labelledby="pix-title">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="pix-title" className="font-display text-6xl leading-none sm:text-7xl">
                  {t('contribute.pix.title')}
                </h2>
                <p className="text-ink-soft">{t('contribute.pix.subtitle')}</p>
              </div>

              <div className="mt-8 grid items-start gap-8 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-bold text-ink">{t('contribute.pix.keyLabel')}</p>
                  <p className="mt-2 break-all rounded-2xl border-2 border-dashed border-gold bg-gold-light/50 px-4 py-3 font-mono text-xl font-semibold tracking-tight sm:text-2xl">
                    {site.pix.key}
                  </p>
                  <CopyButton text={pixKeyToCopy(site.pix.key)} />
                  <dl className="mt-6 divide-y divide-line rounded-2xl bg-cream px-4">
                    <Row label={t('contribute.pix.keyType')} value={site.pix.keyType[lang]} />
                    <Row label={t('contribute.pix.holder')} value={site.pix.holder} />
                    <Row label={t('contribute.pix.bank')} value={site.pix.bank} />
                  </dl>
                  <p className="mt-3 text-ink-soft">{t('contribute.pix.holderNote')}</p>
                </div>
                <motion.figure
                  className="mx-auto text-center"
                  initial={{ rotate: -4 }}
                  whileInView={{ rotate: 2 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 120, damping: 12 }}
                >
                  <img
                    src={site.pix.qrImage}
                    alt={t('contribute.pix.qrAlt')}
                    width={220}
                    height={220}
                    loading="lazy"
                    className="h-48 w-48 rounded-3xl bg-white p-3 shadow-[0_20px_40px_-24px_rgb(110_80_50/0.6)] ring-4 ring-peach-light"
                  />
                  <figcaption className="mt-3 max-w-48 text-sm text-ink-soft">{t('contribute.pix.qrHint')}</figcaption>
                </motion.figure>
              </div>
            </section>
          </Reveal>

          {/* ZELLE */}
          <Reveal delay={0.1} className="relative isolate overflow-hidden rounded-[28px] px-6 py-8 sm:px-10 sm:py-12">
            <section aria-labelledby="zelle-title">
              <Grainient palette="aconchego" className="absolute inset-0 -z-10" />
              <h2 id="zelle-title" className="font-display text-5xl leading-none sm:text-6xl">
                {t('contribute.zelle.title')}
              </h2>
              <p className="mt-3 text-ink-soft">{t('contribute.zelle.subtitle')}</p>
              <dl className="mt-8 divide-y divide-line rounded-2xl bg-white/70 px-4">
                <Row label={t('contribute.zelle.recipient')} value={site.zelle.recipient} />
                <Row label={t('contribute.zelle.contact')} value={site.zelle.contact} big />
                <Row label={t('contribute.zelle.bank')} value={site.zelle.bank} />
              </dl>
              <p className="hand mt-6 text-2xl leading-snug text-terracotta-dark">{site.zelle.note[lang]}</p>
            </section>
          </Reveal>
        </div>

        <div className="mt-20">
          <ContributionJourney />
        </div>

        {/* Contribuidor recorrente: cadastro para receber lembretes */}
        <RecurringContributionForm />

        {/* Contribuições que não são dinheiro (combinadas por e-mail) */}
        {site.contactEmail && (
          <Reveal as="section" className="mt-16 grid items-center gap-8 rounded-[36px] bg-peach-light px-7 py-10 sm:px-12 md:grid-cols-[auto_1fr_auto] md:gap-12">
            <motion.span
              className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-terracotta shadow-sm"
              initial="rest"
              whileInView="hover"
              viewport={{ once: true }}
            >
              <HeartIcon size={38} />
            </motion.span>
            <div>
              <h2 className="font-display text-3xl leading-tight sm:text-4xl">{t('contribute.inKind.title')}</h2>
              <p className="mt-3 max-w-2xl text-lg text-ink-soft">{t('contribute.inKind.text')}</p>
            </div>
            <div>
              <motion.a
                href={mailto(site.contactEmail, t('contribute.inKind.subject'), t('contribute.inKind.body'))}
                className="btn btn-warm"
                initial="rest"
                whileHover="hover"
                whileFocus="hover"
              >
                <MailIcon />
                {t('contribute.inKind.button')}
              </motion.a>
              <p className="mt-2 text-sm text-ink-soft">{site.contactEmail}</p>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}

/**
 * CNPJ/CPF são copiados só com os números (05564028000175): é o formato que
 * todos os apps de banco aceitam. Na tela a chave continua com a pontuação.
 */
function pixKeyToCopy(key: string) {
  return /^[\d./-]+$/.test(key) ? key.replace(/\D/g, '') : key;
}

function Row({ label, value, big = false }: { label: string; value: string; big?: boolean }) {
  if (!value) return null; // ainda não informado em site.ts
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
      <dt className="font-bold text-ink-soft">{label}</dt>
      <dd className={`break-words text-right ${big ? 'text-lg font-bold text-forest' : ''}`}>{value}</dd>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const { t } = useTranslation();
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
      setTimeout(() => setState('idle'), 3000);
    } catch {
      setState('failed');
    }
  }

  return (
    <div className="mt-3">
      <button type="button" onClick={copy} className="btn btn-primary w-full sm:w-auto">
        <CopyIcon copied={state === 'copied'} />
        {state === 'copied' ? t('contribute.pix.copied') : t('contribute.pix.copy')}
      </button>
      <p role="status" className="mt-2 min-h-6 text-sm font-bold text-sage-dark">
        {state === 'copied' ? t('contribute.pix.copied') : state === 'failed' ? t('contribute.pix.copyFail') : ''}
      </p>
    </div>
  );
}
