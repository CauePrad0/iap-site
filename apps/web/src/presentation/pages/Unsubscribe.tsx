import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePageMeta } from '../hooks/usePageMeta';
import { useDependencies } from '../providers/DependenciesProvider';
import { CheckIcon } from '../icons';

/**
 * /lembretes/cancelar?id=…&token=… — link que vai em cada lembrete.
 * Pede um clique de confirmação (leitores de e-mail abrem links sozinhos;
 * sem o clique, ninguém seria descadastrado por engano).
 */
export default function Unsubscribe() {
  const { t } = useTranslation();
  const { unsubscribeContributor } = useDependencies();
  const [params] = useSearchParams();
  usePageMeta(t('unsubscribe.title'));
  const id = params.get('id') ?? '';
  const token = params.get('token') ?? '';
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'invalid' | 'failed'>(id && token ? 'idle' : 'invalid');

  async function confirm() {
    setState('busy');
    setState(await unsubscribeContributor.execute(id, token));
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:py-24">
      <meta name="robots" content="noindex" />
      <div role={state === 'done' || state === 'invalid' || state === 'failed' ? 'status' : undefined} className="sheet px-6 py-10 text-center sm:px-10">
        {state === 'done' ? (
          <>
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage text-white">
              <CheckIcon size={34} />
            </span>
            <h1 className="mt-4 font-display text-4xl">{t('unsubscribe.doneTitle')}</h1>
            <p className="mt-3 text-lg text-ink-soft">{t('unsubscribe.doneText')}</p>
            <Link to="/contribuir" className="btn btn-ghost mt-6">
              {t('unsubscribe.back')}
            </Link>
          </>
        ) : state === 'invalid' ? (
          <>
            <h1 className="font-display text-4xl">{t('unsubscribe.invalidTitle')}</h1>
            <p className="mt-3 text-lg text-ink-soft">{t('unsubscribe.invalidText')}</p>
          </>
        ) : (
          <>
            <h1 className="font-display text-4xl">{t('unsubscribe.title')}</h1>
            <p className="mt-3 text-lg text-ink-soft">{t('unsubscribe.text')}</p>
            {state === 'failed' && <p className="mt-4 font-semibold text-red-800">{t('unsubscribe.failed')}</p>}
            <button type="button" onClick={confirm} disabled={state === 'busy'} className="btn btn-primary mt-6">
              {state === 'busy' ? t('unsubscribe.busy') : t('unsubscribe.confirm')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
