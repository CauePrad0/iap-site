import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { PASSWORD_MIN } from '@iap/shared/constants';
import { useTranslation } from 'react-i18next';
import { GatewayError } from '../../domain/ports';
import type { Admin as AdminUser, Testimonial, TestimonialStatus } from '../../domain/types';
import { formatDate } from '../utils/format';
import { useLang } from '../hooks/useContent';
import { usePageMeta } from '../hooks/usePageMeta';
import { useDependencies } from '../providers/DependenciesProvider';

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
  const [justChanged, setJustChanged] = useState(false);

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
      <div className="sheet px-6 py-6">
        <h1 className="font-display text-4xl tracking-tight">{t('admin.title')}</h1>
        {demo && (
          <p role="note" className="mt-4 rounded-2xl bg-peach-light px-4 py-3 font-semibold text-ink">
            ⚠️ {t('admin.devWarning')}
          </p>
        )}
        {apiDown && <p className="mt-4 rounded-2xl border-2 border-red-700 bg-red-50 px-4 py-3 text-red-800">{t('admin.apiError')}</p>}

        {user && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-ink-soft">{t('admin.signedInAs', { email: user.email })}</p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={async () => {
                await moderation.signOut();
                setUser(null);
              }}
            >
              {t('admin.signOut')}
            </button>
          </div>
        )}
      </div>

      {user === null && <LoginForm onDone={setUser} />}
      {user?.mustChangePassword && (
        <ChangePasswordForm
          onDone={(u) => {
            setUser(u);
            setJustChanged(true);
          }}
        />
      )}
      {justChanged && user && !user.mustChangePassword && (
        <p role="status" className="mt-6 rounded-2xl bg-leaf px-4 py-3 font-semibold text-forest">
          {t('admin.passwordSaved')}
        </p>
      )}
      {user && !user.mustChangePassword && <Moderation />}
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
    <form onSubmit={submit} className="sheet mx-auto mt-8 max-w-md space-y-4 px-6 py-8">
      <h2 className="font-display text-3xl tracking-tight">{t('admin.loginTitle')}</h2>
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
      <button type="submit" disabled={busy} className="btn btn-primary w-full">
        {busy ? t('admin.signingIn') : t('admin.signIn')}
      </button>
    </form>
  );
}

/** Primeiro acesso: troca obrigatória da senha provisória */
function ChangePasswordForm({ onDone }: { onDone: (u: AdminUser) => void }) {
  const { t } = useTranslation();
  const { moderation } = useDependencies();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (next.length < PASSWORD_MIN) return setError(t('admin.passwordErrors.passwordTooShort', { min: PASSWORD_MIN }));
    if (next !== confirm) return setError(t('admin.passwordErrors.mismatch'));
    setBusy(true);
    try {
      onDone(await moderation.changePassword(current, next));
    } catch (err) {
      const code = err instanceof GatewayError ? Object.values(err.fields ?? {})[0] : undefined;
      setError(
        code
          ? t(`admin.passwordErrors.${code}`, { min: PASSWORD_MIN, defaultValue: t('admin.actionError') })
          : err instanceof GatewayError && err.kind === 'rate_limited'
            ? t('testimonials.errors.tooSoon')
            : t('admin.actionError'),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="sheet mx-auto mt-8 max-w-md space-y-4 px-6 py-8" aria-labelledby="pw-title">
      <h2 id="pw-title" className="font-display text-3xl tracking-tight">
        {t('admin.setPasswordTitle')}
      </h2>
      <p className="text-ink-soft">{t('admin.setPasswordIntro', { min: PASSWORD_MIN })}</p>
      {error && (
        <p role="alert" className="font-bold text-red-800">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="pw-current" className="field-label">
          {t('admin.currentPassword')}
        </label>
        <input id="pw-current" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} className="field" />
      </div>
      <div>
        <label htmlFor="pw-new" className="field-label">
          {t('admin.newPassword')}
        </label>
        <input
          id="pw-new"
          type="password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN}
          value={next}
          onChange={(e) => setNext(e.target.value)}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="pw-confirm" className="field-label">
          {t('admin.confirmPassword')}
        </label>
        <input
          id="pw-confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="field"
        />
      </div>
      <button type="submit" disabled={busy} className="btn btn-primary w-full">
        {busy ? t('admin.savingPassword') : t('admin.savePassword')}
      </button>
    </form>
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
      <div role="tablist" aria-label={t('admin.title')} className="flex w-fit flex-wrap gap-1 rounded-full bg-white p-1 shadow-sm">
        {TABS.map((s) => (
          <button
            key={s}
            role="tab"
            type="button"
            aria-selected={tab === s}
            onClick={() => setTab(s)}
            className={`btn btn-sm border-transparent ${tab === s ? 'bg-sage-dark text-white' : 'text-ink hover:bg-peach-light'}`}
          >
            {t(`admin.tabs.${s}`)}
          </button>
        ))}
        <button type="button" onClick={load} className="btn btn-sm border-transparent text-ink underline">
          {t('admin.refresh')}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-2 font-semibold text-red-800">
          {error}
        </p>
      )}

      <div role="tabpanel" className="mt-6" aria-busy={items === null}>
        {items === null ? (
          <p className="rounded-xl bg-white px-4 py-2 text-ink-soft">…</p>
        ) : items.length === 0 ? (
          <p className="rounded-xl bg-white px-4 py-2 text-ink-soft">{t('admin.empty')}</p>
        ) : (
          <ul className="space-y-4">
            {items.map((it) => (
              <li key={it.id}>
                <div className="sheet px-5 py-5">
                  <p className="text-sm text-ink-soft">
                    {t('admin.receivedAt', { date: formatDate(it.createdAt, lang) })} · {it.language.toUpperCase()}
                  </p>
                  <p className="mt-1 font-semibold text-ink">
                    {it.name ?? <em className="font-normal">{t('testimonials.anonymous')}</em>}
                    {it.relation && <span className="font-normal text-ink-soft"> — {it.relation}</span>}
                  </p>
                  <p lang={it.language} className="mt-2 whitespace-pre-line">
                    {it.message}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {it.status !== 'approved' && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => act(() => moderation.approve(it.id))}>
                        {t('admin.approve')}
                      </button>
                    )}
                    {it.status !== 'rejected' && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => act(() => moderation.reject(it.id))}>
                        {t('admin.reject')}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm border-red-700 bg-white text-red-800 hover:bg-red-50"
                      onClick={() => window.confirm(t('admin.confirmDelete')) && act(() => moderation.remove(it.id))}
                    >
                      {t('admin.delete')}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
