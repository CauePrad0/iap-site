import { useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGS, LIMITS, type TestimonialErrorCode } from '@iap/shared';
import type { Lang } from '../../domain/types';
import { useLang } from '../hooks/useContent';
import { useDependencies } from '../providers/DependenciesProvider';
import { CheckIcon } from './Icons';
import { Glass } from '../glass/Glass';

type Field = 'name' | 'relation' | 'message' | 'consent';

const MIN_FILL_MS = 3000; // robôs costumam enviar em menos de 3 s

/** Texto traduzido para cada código de erro vindo da validação compartilhada */
const ERROR_PARAMS: Record<TestimonialErrorCode, Record<string, number>> = {
  nameRequired: {},
  nameTooLong: { max: LIMITS.nameMax },
  relationTooLong: { max: LIMITS.relationMax },
  messageTooShort: { min: LIMITS.messageMin },
  messageTooLong: { max: LIMITS.messageMax },
  consentRequired: {},
  languageInvalid: {},
};

/**
 * Formulário de depoimento. Valida com as mesmas regras da API e envia
 * pelo caso de uso SubmitTestimonial. Proteção contra spam: campo
 * "honeypot" invisível, tempo mínimo de preenchimento, limite de envios
 * por IP no servidor e limites de tamanho (também no banco).
 */
export default function TestimonialForm() {
  const { t } = useTranslation();
  const { submitTestimonial } = useDependencies();
  const uiLang = useLang();
  const startedAt = useRef(Date.now());
  const successRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLParagraphElement>(null);

  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');
  const [language, setLanguage] = useState<Lang>(uiLang);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const showFormError = (msg: string) => {
    setFormError(msg);
    requestAnimationFrame(() => summaryRef.current?.focus());
  };

  const translate = (fields: Partial<Record<string, TestimonialErrorCode>>) => {
    const out: Partial<Record<Field, string>> = {};
    for (const [field, code] of Object.entries(fields)) {
      if (!code || !(code in ERROR_PARAMS)) continue;
      out[field as Field] = t(`testimonials.errors.${code}`, ERROR_PARAMS[code]);
    }
    return out;
  };

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError('');
    const input = { name, relation, message, language, consent: consent as true };

    const local = submitTestimonial.validate(input);
    setErrors(translate(local));
    if (Object.keys(local).length) return showFormError(t('testimonials.errors.summary'));

    // Robô (enviou rápido demais)? Finge que deu certo e não envia nada.
    if (Date.now() - startedAt.current < MIN_FILL_MS) return finish();

    setSending(true);
    const result = await submitTestimonial.execute(input, website);
    setSending(false);

    if (result.ok) return finish();
    if (result.reason === 'invalid') {
      setErrors(translate(result.fields));
      return showFormError(t('testimonials.errors.summary'));
    }
    showFormError(t(result.reason === 'tooSoon' ? 'testimonials.errors.tooSoon' : 'testimonials.errors.generic'));
  }

  function finish() {
    setSent(true);
    setName('');
    setRelation('');
    setMessage('');
    setConsent(false);
    requestAnimationFrame(() => successRef.current?.focus());
  }

  if (sent) {
    return (
      <Glass variant="panel" ref={successRef} tabIndex={-1} role="status" className="rounded-[32px] px-6 py-10 text-center focus:outline-none">
        <Glass variant="tinted" className="mx-auto flex h-16 w-16 items-center justify-center rounded-full">
          <CheckIcon width={36} height={36} />
        </Glass>
        <h3 className="mt-4 text-3xl">{t('testimonials.form.successTitle')}</h3>
        <p className="mt-2 text-lg">{t('testimonials.form.successText')}</p>
        <Glass
          as="button"
          type="button"
          variant="clear"
          interactive
          className="btn mt-6"
          onClick={() => {
            setSent(false);
            startedAt.current = Date.now();
          }}
        >
          {t('testimonials.form.sendAnother')}
        </Glass>
      </Glass>
    );
  }

  const remaining = LIMITS.messageMax - message.length;
  const fieldClass = (k: Field) => `field ${errors[k] ? 'border-red-700' : ''}`;
  const errorText = (k: Field) =>
    errors[k] ? (
      <p id={`err-${k}`} className="mt-1 font-bold text-red-800">
        {errors[k]}
      </p>
    ) : null;

  return (
    <Glass as="form" variant="panel" onSubmit={onSubmit} noValidate className="space-y-5 rounded-[32px] px-5 py-8 sm:px-10">
      <div className="text-center">
        <h2 id="form-title" className="text-3xl sm:text-4xl">
          {t('testimonials.form.title')}
        </h2>
        <p className="mt-2 text-ink-soft">{t('testimonials.form.intro')}</p>
      </div>

      {formError && (
        <p ref={summaryRef} tabIndex={-1} role="alert" className="rounded-2xl border-2 border-red-700 bg-red-50/95 px-4 py-3 font-bold text-red-800">
          {formError}
        </p>
      )}

      <div>
        <label htmlFor="t-name" className="field-label">
          {t('testimonials.form.name')}
        </label>
        <input
          id="t-name"
          type="text"
          autoComplete="name"
          maxLength={LIMITS.nameMax + 20}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'err-name' : undefined}
          className={fieldClass('name')}
          required
        />
        {errorText('name')}
      </div>

      <div>
        <label htmlFor="t-relation" className="field-label">
          {t('testimonials.form.relation')} <span className="font-normal text-ink-soft">{t('testimonials.form.optional')}</span>
        </label>
        <input
          id="t-relation"
          type="text"
          maxLength={LIMITS.relationMax + 20}
          value={relation}
          onChange={(e) => setRelation(e.target.value)}
          placeholder={t('testimonials.form.relationHint')}
          aria-invalid={!!errors.relation}
          aria-describedby={errors.relation ? 'err-relation' : undefined}
          className={fieldClass('relation')}
        />
        {errorText('relation')}
      </div>

      <div>
        <label htmlFor="t-message" className="field-label">
          {t('testimonials.form.message')}
        </label>
        <textarea
          id="t-message"
          rows={6}
          maxLength={LIMITS.messageMax}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={`t-message-count${errors.message ? ' err-message' : ''}`}
          className={fieldClass('message')}
          required
        />
        <p id="t-message-count" className={`mt-1 text-sm ${remaining < 100 ? 'font-bold text-gold-dark' : 'text-ink-soft'}`}>
          {t('testimonials.form.charsLeft', { count: remaining })}
        </p>
        {errorText('message')}
      </div>

      <div>
        <label htmlFor="t-language" className="field-label">
          {t('testimonials.form.language')}
        </label>
        <select id="t-language" value={language} onChange={(e) => setLanguage(e.target.value as Lang)} className="field">
          {LANGS.map((l) => (
            <option key={l} value={l}>
              {t(`languages.${l}`)}
            </option>
          ))}
        </select>
      </div>

      {/* Honeypot: invisível para pessoas; robôs costumam preencher */}
      <div className="sr-only-iap" aria-hidden="true">
        <label htmlFor="t-website">{t('testimonials.form.honeypot')}</label>
        <input id="t-website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white/60 px-4 py-3">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? 'err-consent' : undefined}
            className="mt-1 h-6 w-6 shrink-0 accent-sage"
          />
          <span>{t('testimonials.form.consent')}</span>
        </label>
        {errorText('consent')}
      </div>

      <Glass as="button" type="submit" variant="tinted" interactive disabled={sending} className="btn w-full text-lg sm:w-auto">
        {sending ? t('testimonials.form.sending') : t('testimonials.form.submit')}
      </Glass>
    </Glass>
  );
}
