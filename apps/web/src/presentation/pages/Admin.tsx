import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { GatewayError } from '../../domain/ports';
import type { Admin as AdminUser, Testimonial, TestimonialStatus } from '../../domain/types';
import { formatDate } from '../utils/format';
import { useLang } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import { useDependencies } from '../providers/DependenciesProvider';
import { Glass } from '../glass/Glass';

const TABS: TestimonialStatus[] = ['pending', 'approved', 'rejected'];

/**
 * /admin — moderação de depoimentos.
 * Login com e-mail e senha na API Node (sessão em cookie httpOnly).
 */
export default function Admin() {
  const { t } = useTranslation();
  const { moderation, serverInfo } = useDependencies();
  usePageMeta(t('admin.title'));
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined);
  const [apiDown, setApiDown] = useState(false);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    moderation
      .currentAdmin()
      .then(setUser)
      .catch(() => setApiDown(true));
    serverInfo.storage().then((s) => setDemo(s === 'memory'));
  }, [moderation, serverInfo]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Página de administração não deve ser indexada */}
      <meta name="robots" content="noindex" />
      <Glass variant="panel" className="rounded-[32px] px-6 py-6">
        <h1 className="text-4xl">{t('admin.title')}</h1>
        {demo && (
          <p role="note" className="mt-4 rounded-2xl border-2 border-gold bg-peach/80 px-4 py-3 font-bold text-ink">
            ⚠️ {t('admin.devWarning')}
          </p>
        )}
        {apiDown && <p className="mt-4 rounded-2xl border-2 border-red-700 bg-red-50 px-4 py-3 text-red-800">{t('admin.apiError')}</p>}

        {user && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-ink-soft">{t('admin.signedInAs', { email: user.email })}</p>
            <Glass
              as="button"
              type="button"
              variant="clear"
              interactive
              className="btn min-h-10 py-2"
              onClick={async () => {
                await moderation.signOut();
                setUser(null);
              }}
            >
              {t('admin.signOut')}
            </Glass>
          </div>
        )}
      </Glass>

      {user === null && <LoginForm onDone={setUser} />}
      {user && <Moderation />}
    </div>
  );
}

function LoginForm({ onDone }: { onDone: (u: AdminUser) => void }) {
  const { t } = useTranslation();
  const { moderation } = useDependencies();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onDone(await moderation.signIn(email, password));
    } catch (err) {
      setError(
        err instanceof GatewayError && err.kind === 'rate_limited'
          ? t('testimonials.errors.tooSoon')
          : err instanceof GatewayError && err.kind === 'unauthorized'
            ? t('admin.loginError')
            : t('admin.apiError'),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Glass as="form" variant="panel" onSubmit={submit} className="mx-auto mt-8 max-w-md space-y-4 rounded-[32px] px-6 py-8">
      <h2 className="text-3xl">{t('admin.loginTitle')}</h2>
      {error && (
        <p role="alert" className="font-bold text-red-800">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="a-email" className="field-label">
          {t('admin.email')}
        </label>
        <input id="a-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
      </div>
      <div>
        <label htmlFor="a-pass" className="field-label">
          {t('admin.password')}
        </label>
        <input
          id="a-pass"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="field"
        />
      </div>
      <Glass as="button" type="submit" variant="tinted" interactive disabled={busy} className="btn w-full">
        {busy ? t('admin.signingIn') : t('admin.signIn')}
      </Glass>
    </Glass>
  );
}

function Moderation() {
  const { t } = useTranslation();
  const lang = useLang();
  const { moderation } = useDependencies();
  const [tab, setTab] = useState<TestimonialStatus>('pending');
  const [items, setItems] = useState<Testimonial[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setItems(null);
    setError('');
    try {
      setItems(await moderation.list(tab));
    } catch {
      setError(t('admin.actionError'));
      setItems([]);
    }
  }, [moderation, tab, t]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(fn: () => Promise<void>) {
    setError('');
    try {
      await fn();
      await load();
    } catch {
      setError(t('admin.actionError'));
    }
  }

  return (
    <section className="mt-8">
      <Glass variant="bar" role="tablist" aria-label={t('admin.title')} className="flex w-fit flex-wrap gap-1 rounded-full p-1.5">
        {TABS.map((s) => (
          <button
            key={s}
            role="tab"
            type="button"
            aria-selected={tab === s}
            onClick={() => setTab(s)}
            className={`btn min-h-10 py-2 ${tab === s ? 'glass glass-tinted' : 'text-sage-dark hover:bg-white/50'}`}
          >
            {t(`admin.tabs.${s}`)}
          </button>
        ))}
        <button type="button" onClick={load} className="btn min-h-10 py-2 text-sage-dark underline">
          {t('admin.refresh')}
        </button>
      </Glass>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-white/85 px-4 py-2 font-bold text-red-800">
          {error}
        </p>
      )}

      <div role="tabpanel" className="mt-6" aria-busy={items === null}>
        {items === null ? (
          <p className="rounded-2xl bg-white/75 px-4 py-2 text-ink-soft">…</p>
        ) : items.length === 0 ? (
          <p className="rounded-2xl bg-white/75 px-4 py-2 text-ink-soft">{t('admin.empty')}</p>
        ) : (
          <ul className="space-y-4">
            {items.map((it) => (
              <li key={it.id}>
                <Glass variant="panel" className="rounded-3xl px-5 py-5">
                  <p className="text-sm text-ink-soft">
                    {t('admin.receivedAt', { date: formatDate(it.createdAt, lang) })} · {it.language.toUpperCase()}
                  </p>
                  <p className="mt-1 font-bold text-sage-dark">
                    {it.name}
                    {it.relation && <span className="font-normal text-ink-soft"> — {it.relation}</span>}
                  </p>
                  <p lang={it.language} className="mt-2 whitespace-pre-line">
                    {it.message}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {it.status !== 'approved' && (
                      <Glass as="button" type="button" variant="tinted" interactive className="btn min-h-10 py-2" onClick={() => act(() => moderation.approve(it.id))}>
                        {t('admin.approve')}
                      </Glass>
                    )}
                    {it.status !== 'rejected' && (
                      <Glass as="button" type="button" variant="clear" interactive className="btn min-h-10 py-2" onClick={() => act(() => moderation.reject(it.id))}>
                        {t('admin.reject')}
                      </Glass>
                    )}
                    <button
                      type="button"
                      className="btn min-h-10 border-2 border-red-700 bg-white/90 py-2 text-red-800 hover:bg-red-50"
                      onClick={() => window.confirm(t('admin.confirmDelete')) && act(() => moderation.remove(it.id))}
                    >
                      {t('admin.delete')}
                    </button>
                  </div>
                </Glass>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
