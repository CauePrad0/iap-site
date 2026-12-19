import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CONTRIBUTOR_LIMITS,
  REMINDER_FREQUENCIES,
  type ContributionCurrency,
  type ContributorErrorCode,
  type ReminderChannel,
} from '@iap/shared/constants';
import { LOCALE, type Lang } from '../../domain/types';
import { useLang } from '../hooks/useContent';
import { useDependencies } from '../providers/DependenciesProvider';
import { CheckIcon, HeartIcon, MailIcon, WhatsappIcon } from '../icons';
import { Reveal } from '../motion';

type Field = 'name' | 'email' | 'phone' | 'amount' | 'startDate' | 'frequencyMonths' | 'consent';

const MIN_FILL_MS = 3000; // robôs costumam enviar em menos de 3 s

const ERROR_PARAMS: Partial<Record<ContributorErrorCode, Record<string, number>>> = {
  nameTooLong: { max: CONTRIBUTOR_LIMITS.nameMax },
  amountTooLow: { min: CONTRIBUTOR_LIMITS.amountMin },
  amountTooHigh: { max: CONTRIBUTOR_LIMITS.amountMax },
};

/** Hoje no aparelho da pessoa (AAAA-MM-DD) */
function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Entende "50", "50,00", "1.234,56" e "1,234.56". Devolve NaN se não for número
 * (a validação compartilhada transforma isso em "valor inválido").
 */
export function parseAmount(raw: string, lang: Lang): number {
  let s = raw.replace(/[^\d.,]/g, '');
  if (!s) return Number.NaN;
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma >= 0 && lastDot >= 0) {
    const decimal = lastComma > lastDot ? ',' : '.';
    s = s.split(decimal === ',' ? '.' : ',').join('').replace(decimal, '.');
  } else if (lastComma >= 0) {
    s = /^\d{1,3}(,\d{3})+$/.test(s) && lang === 'en' ? s.replace(/,/g, '') : s.replace(',', '.');
  } else if (lastDot >= 0 && lang !== 'en' && /^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, ''); // "1.000" em português/espanhol = mil
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : Number.NaN;
}

/**
 * Cadastro de contribuidor recorrente: a pessoa escolhe valor, data,
 * frequência e por onde quer ser lembrada (e-mail ou WhatsApp). O site não
 * cobra nada: só envia o lembrete com os dados do Pix ou do Zelle.
 */
export default function RecurringContributionForm() {
  const { t } = useTranslation();
  const { registerContributor } = useDependencies();
  const lang = useLang();
  const startedAt = useRef(Date.now());
  const successRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLParagraphElement>(null);

  const [name, setName] = useState('');
  const [channel, setChannel] = useState<ReminderChannel>('whatsapp');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [currency, setCurrency] = useState<ContributionCurrency>(lang === 'pt' ? 'BRL' : 'USD');
  const [amount, setAmount] = useState('');
  const [startDate, setStartDate] = useState(todayIso);
  const [frequencyMonths, setFrequencyMonths] = useState<number>(1);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ name: string; date: string } | null>(null);

  const showFormError = (msg: string) => {
    setFormError(msg);
    requestAnimationFrame(() => summaryRef.current?.focus());
  };

  const translate = (fields: Partial<Record<string, ContributorErrorCode>>) => {
    const out: Partial<Record<Field, string>> = {};
    for (const [field, code] of Object.entries(fields)) {
      if (!code) continue;
      out[field as Field] = t(`contribute.recurring.errors.${code}`, ERROR_PARAMS[code] ?? {});
    }
    return out;
  };

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError('');
    const input = {
      name,
      channel,
      email: channel === 'email' ? email : '',
      phone: channel === 'whatsapp' ? phone : '',
      amount: parseAmount(amount, lang),
      currency,
      startDate,
      frequencyMonths,
      language: lang,
      consent: consent as true,
    };

    const local = await registerContributor.validate(input);
    setErrors(translate(local));
    if (Object.keys(local).length) return showFormError(t('contribute.recurring.errors.summary'));

    if (Date.now() - startedAt.current < MIN_FILL_MS) return finish();

    setSending(true);
    const result = await registerContributor.execute(input, website);
    setSending(false);

    if (result.ok) return finish();
    if (result.reason === 'invalid') {
      setErrors(translate(result.fields));
      return showFormError(t('contribute.recurring.errors.summary'));
    }
    showFormError(t(result.reason === 'tooSoon' ? 'contribute.recurring.errors.tooSoon' : 'contribute.recurring.errors.generic'));
  }

  function finish() {
    const date = new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(`${startDate}T12:00:00Z`),
    );
    setDone({ name: name.trim().split(/\s+/)[0] ?? '', date });
    setName('');
    setEmail('');
    setPhone('');
    setAmount('');
    setConsent(false);
    requestAnimationFrame(() => successRef.current?.focus());
  }

  const errorText = (k: Field) =>
    errors[k] ? (
      <p id={`rc-err-${k}`} className="mt-1 font-semibold text-red-800">
        {errors[k]}
      </p>
    ) : null;
  const describedBy = (k: Field, hint?: string) => [hint, errors[k] ? `rc-err-${k}` : ''].filter(Boolean).join(' ') || undefined;

  return (
    <section aria-labelledby="recurring-title" className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="tag">
          <HeartIcon size={18} /> {t('contribute.recurring.tag')}
        </p>
        <h2 id="recurring-title" className="h-section mt-5">
          {t('contribute.recurring.title')}
        </h2>
        <p className="mt-5 max-w-md text-lg text-ink-soft">{t('contribute.recurring.intro')}</p>
        <p className="hand mt-6 max-w-md text-2xl leading-snug text-terracotta-dark">{t('contribute.recurring.noCharge')}</p>
      </div>

      <Reveal>
        {done ? (
          <div ref={successRef} tabIndex={-1} role="status" className="sheet px-6 py-12 text-center focus:outline-none">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage text-white">
              <CheckIcon size={34} />
            </span>
            <h3 className="mt-4 text-3xl">{t('contribute.recurring.successTitle', { name: done.name })}</h3>
            <p className="mt-2 text-lg">{t('contribute.recurring.successText', { date: done.date })}</p>
            <button
              type="button"
              className="btn btn-ghost mt-6"
              onClick={() => {
                setDone(null);
                startedAt.current = Date.now();
              }}
            >
              {t('contribute.recurring.another')}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate aria-labelledby="recurring-title" className="sheet space-y-6 px-5 py-8 sm:px-10 sm:py-10">
            {formError && (
              <p ref={summaryRef} tabIndex={-1} role="alert" className="rounded-xl border-l-4 border-red-700 bg-red-50 px-4 py-3 font-semibold text-red-800">
                {formError}
              </p>
            )}

            <div>
              <label htmlFor="rc-name" className="field-label">
                {t('contribute.recurring.name')}
              </label>
              <input
                id="rc-name"
                type="text"
                autoComplete="name"
                maxLength={CONTRIBUTOR_LIMITS.nameMax + 20}
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={describedBy('name')}
                className="field"
                required
              />
              {errorText('name')}
            </div>

            <fieldset>
              <legend className="field-label">{t('contribute.recurring.channel')}</legend>
              <div className="grid grid-cols-2 gap-3">
                <ChannelOption value="whatsapp" current={channel} onSelect={setChannel} icon={<WhatsappIcon size={24} />} label={t('contribute.recurring.whatsapp')} />
                <ChannelOption value="email" current={channel} onSelect={setChannel} icon={<MailIcon size={24} />} label={t('contribute.recurring.email')} />
              </div>
            </fieldset>

            {channel === 'whatsapp' ? (
              <div>
                <label htmlFor="rc-phone" className="field-label">
                  {t('contribute.recurring.phone')}
                </label>
                <input
                  id="rc-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={24}
                  placeholder="+55 81 99999-9999"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  aria-invalid={!!errors.phone}
                  aria-describedby={describedBy('phone', 'rc-phone-hint')}
                  className="field"
                  required
                />
                <p id="rc-phone-hint" className="mt-1 text-sm text-ink-soft">
                  {t('contribute.recurring.phoneHint')}
                </p>
                {errorText('phone')}
              </div>
            ) : (
              <div>
                <label htmlFor="rc-email" className="field-label">
                  {t('contribute.recurring.emailLabel')}
                </label>
                <input
                  id="rc-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={CONTRIBUTOR_LIMITS.emailMax}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={describedBy('email')}
                  className="field"
                  required
                />
                {errorText('email')}
              </div>
            )}

            <div>
              <label htmlFor="rc-amount" className="field-label">
                {t('contribute.recurring.amount')}
              </label>
              <div className="flex gap-2">
                <select
                  aria-label={t('contribute.recurring.currency')}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as ContributionCurrency)}
                  className="field w-auto shrink-0"
                >
                  <option value="BRL">R$ · Pix</option>
                  <option value="USD">US$ · Zelle</option>
                </select>
                <input
                  id="rc-amount"
                  type="text"
                  inputMode="decimal"
                  placeholder={currency === 'BRL' ? '50,00' : '25.00'}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  aria-invalid={!!errors.amount}
                  aria-describedby={describedBy('amount')}
                  className="field min-w-0"
                  required
                />
              </div>
              {errorText('amount')}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="rc-start" className="field-label">
                  {t('contribute.recurring.startDate')}
                </label>
                <input
                  id="rc-start"
                  type="date"
                  min={todayIso()}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  aria-invalid={!!errors.startDate}
                  aria-describedby={describedBy('startDate', 'rc-start-hint')}
                  className="field"
                  required
                />
                <p id="rc-start-hint" className="mt-1 text-sm text-ink-soft">
                  {t('contribute.recurring.startDateHint')}
                </p>
                {errorText('startDate')}
              </div>
              <div>
                <label htmlFor="rc-frequency" className="field-label">
                  {t('contribute.recurring.frequency')}
                </label>
                <select
                  id="rc-frequency"
                  value={frequencyMonths}
                  onChange={(e) => setFrequencyMonths(Number(e.target.value))}
                  aria-invalid={!!errors.frequencyMonths}
                  aria-describedby={describedBy('frequencyMonths')}
                  className="field"
                >
                  {REMINDER_FREQUENCIES.map((m) => (
                    <option key={m} value={m}>
                      {t(`contribute.recurring.frequencies.${m}`)}
                    </option>
                  ))}
                </select>
                {errorText('frequencyMonths')}
              </div>
            </div>

            <div>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl bg-peach-light px-4 py-3">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  aria-invalid={!!errors.consent}
                  aria-describedby={describedBy('consent')}
                  className="mt-1 h-6 w-6 shrink-0 accent-sage"
                />
                <span>{t('contribute.recurring.consent')}</span>
              </label>
              {errorText('consent')}
            </div>

            {/* Honeypot: invisível para pessoas; robôs costumam preencher */}
            <div className="sr-only-iap" aria-hidden="true">
              <label htmlFor="rc-website">{t('testimonials.form.honeypot')}</label>
              <input id="rc-website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>

            <button type="submit" disabled={sending} className="btn btn-primary w-full text-lg sm:w-auto">
              {sending ? t('contribute.recurring.sending') : t('contribute.recurring.submit')}
            </button>
            <p className="text-ink-soft">{t('contribute.recurring.privacy')}</p>
          </form>
        )}
      </Reveal>
    </section>
  );
}

function ChannelOption({
  value,
  current,
  onSelect,
  icon,
  label,
}: {
  value: ReminderChannel;
  current: ReminderChannel;
  onSelect: (c: ReminderChannel) => void;
  icon: ReactNode;
  label: string;
}) {
  const checked = value === current;
  return (
    <label
      className={`flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-3 py-3 font-bold transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-sage/30 ${
        checked ? 'border-sage-dark bg-leaf text-forest' : 'border-line bg-white text-ink hover:bg-peach-light'
      }`}
    >
      <input type="radio" name="rc-channel" value={value} checked={checked} onChange={() => onSelect(value)} className="sr-only" />
      {icon}
      {label}
    </label>
  );
}
