import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { site } from '../../config/site';
import { useLang } from '../hooks/useContent';
import { mailto } from '../utils/mailto';
import { usePageMeta } from '../hooks/usePageMeta';
import PageHeading from '../components/PageHeading';
import StatsBox from '../components/StatsBox';
import { CheckIcon, CopyIcon, HeartIcon, MailIcon } from '../components/Icons';
import { FlowerCorner } from '../components/Ornaments';
import { Glass } from '../glass/Glass';

/** Contribuir (/contribuir): só exibe as informações; não há pagamento no site */
export default function Contribute() {
  const { t } = useTranslation();
  const lang = useLang();
  usePageMeta(t('contribute.title'));

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <PageHeading title={t('contribute.title')} intro={t('contribute.intro')} />

      <div className="mt-6">
        <StatsBox title={t('contribute.numbersTitle')} stats={site.financialNumbers} />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[3fr_2fr]">
        {/* PIX */}
        <Glass as="section" variant="panel" aria-labelledby="pix-title" className="rounded-[32px] px-6 py-8 sm:px-10">
          <h2 id="pix-title" className="text-4xl">
            {t('contribute.pix.title')}
          </h2>
          <p className="text-ink-soft">{t('contribute.pix.subtitle')}</p>

          <div className="mt-6 grid items-center gap-6 sm:grid-cols-[1fr_auto]">
            <div>
              <p className="font-bold">{t('contribute.pix.keyLabel')}</p>
              <p className="mt-1 break-all rounded-2xl border-2 border-dashed border-gold bg-white/80 px-4 py-3 font-mono text-xl font-bold text-sage-dark sm:text-2xl">
                {site.pix.key}
              </p>
              <CopyButton text={pixKeyToCopy(site.pix.key)} />
              <dl className="mt-5 space-y-1">
                <Row label={t('contribute.pix.keyType')} value={site.pix.keyType[lang]} />
                <Row label={t('contribute.pix.holder')} value={site.pix.holder} />
                <Row label={t('contribute.pix.bank')} value={site.pix.bank} />
              </dl>
            </div>
            <figure className="mx-auto text-center">
              <img
                src={site.pix.qrImage}
                alt={t('contribute.pix.qrAlt')}
                width={220}
                height={220}
                loading="lazy"
                className="h-52 w-52 rounded-2xl border border-white bg-white p-2 shadow-md"
              />
              <figcaption className="mt-2 max-w-52 text-sm text-ink-soft">{t('contribute.pix.qrHint')}</figcaption>
            </figure>
          </div>
        </Glass>

        {/* ZELLE */}
        <Glass as="section" variant="panel" aria-labelledby="zelle-title" className="rounded-[32px] px-6 py-8 sm:px-10">
          <h2 id="zelle-title" className="text-4xl">
            {t('contribute.zelle.title')}
          </h2>
          <p className="text-ink-soft">{t('contribute.zelle.subtitle')}</p>
          <dl className="mt-6 space-y-3">
            <Row label={t('contribute.zelle.recipient')} value={site.zelle.recipient} big />
            <Row label={t('contribute.zelle.contact')} value={site.zelle.contact} big />
            <Row label={t('contribute.zelle.bank')} value={site.zelle.bank} />
          </dl>
          <p className="mt-5 rounded-2xl bg-white/70 px-4 py-3 text-ink-soft">{site.zelle.note[lang]}</p>
        </Glass>
      </div>

      {/* Contribuições que não são dinheiro */}
      <Glass as="section" variant="panel" className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-[32px] px-6 py-10 text-center sm:px-12">
        <FlowerCorner className="pointer-events-none absolute -left-4 -top-4 w-24 opacity-80" />
        <FlowerCorner position="bottom-right" className="pointer-events-none absolute -bottom-4 -right-4 w-24 opacity-80" />
        <HeartIcon width={44} height={44} className="mx-auto text-sage-dark" />
        <h2 className="mt-3 text-3xl sm:text-4xl">{t('contribute.inKind.title')}</h2>
        <p className="mt-3 text-lg text-ink-soft">{t('contribute.inKind.text')}</p>
        <Glass
          as="a"
          variant="tinted"
          interactive
          href={mailto(site.contactEmail, t('contribute.inKind.subject'), t('contribute.inKind.body'))}
          className="btn mt-6"
        >
          <MailIcon />
          {t('contribute.inKind.button')}
        </Glass>
        <p className="mt-3 text-sm text-ink-soft">{site.contactEmail}</p>
      </Glass>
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
  return (
    <div>
      <dt className="inline font-bold">{label}: </dt>
      <dd className={`inline break-words ${big ? 'text-lg' : ''}`}>{value}</dd>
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
      <Glass as="button" type="button" variant="gold" interactive onClick={copy} className="btn w-full sm:w-auto">
        {state === 'copied' ? <CheckIcon /> : <CopyIcon />}
        {state === 'copied' ? t('contribute.pix.copied') : t('contribute.pix.copy')}
      </Glass>
      <p role="status" className="mt-2 min-h-6 text-sm font-bold text-sage-dark">
        {state === 'copied' ? t('contribute.pix.copied') : state === 'failed' ? t('contribute.pix.copyFail') : ''}
      </p>
    </div>
  );
}
