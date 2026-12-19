/**
 * Contrato compartilhado entre o site (apps/web) e a API (apps/api):
 * tipos, limites e regras de validação dos depoimentos e do login.
 * Mudou uma regra aqui? Ela vale nos dois lados.
 */
import { z } from 'zod';

export * from './constants';
import {
  CONTRIBUTION_CURRENCIES,
  CONTRIBUTOR_LIMITS,
  LANGS,
  LIMITS,
  PASSWORD_MIN,
  REMINDER_CHANNELS,
  REMINDER_FREQUENCIES,
  type ContributionCurrency,
  type ContributorErrorCode,
  type Lang,
  type ReminderChannel,
  type ReminderFrequency,
  type TestimonialErrorCode,
  type TestimonialStatus,
  type TestimonialTranslations,
} from './constants';

const trimmed = z.string().transform((s) => s.trim());

const optionalText = (max: number, code: TestimonialErrorCode) =>
  z
    .string()
    .nullish()
    .transform((s) => (s ?? '').trim())
    .pipe(z.string().max(max, { message: code }))
    .transform((s) => (s === '' ? null : s));

/**
 * Novo depoimento. Com "anonymous: true" o nome não é exigido nem guardado:
 * o depoimento aparece no site como "Anônimo".
 */
export const newTestimonialSchema = z
  .object({
    anonymous: z.boolean().optional().default(false),
    name: optionalText(LIMITS.nameMax, 'nameTooLong'),
    relation: optionalText(LIMITS.relationMax, 'relationTooLong'),
    message: trimmed.pipe(
      z
        .string()
        .min(LIMITS.messageMin, { message: 'messageTooShort' })
        .max(LIMITS.messageMax, { message: 'messageTooLong' }),
    ),
    language: z.enum(LANGS, { message: 'languageInvalid' }),
  })
  .refine((v) => v.anonymous === true || (typeof v.name === 'string' && v.name.trim() !== ''), {
    path: ['name'],
    message: 'nameRequired',
    when: () => true, // mostra junto com os erros dos outros campos
  })
  .transform((v) => ({ ...v, name: v.anonymous ? null : v.name }));

export type NewTestimonialInput = z.input<typeof newTestimonialSchema>;
export type NewTestimonial = z.output<typeof newTestimonialSchema>;

/** Converte erros do zod em { campo: código } */
export function testimonialErrors(error: z.ZodError): Partial<Record<keyof NewTestimonial, TestimonialErrorCode>> {
  const out: Partial<Record<keyof NewTestimonial, TestimonialErrorCode>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof NewTestimonial;
    if (field && !out[field]) out[field] = issue.message as TestimonialErrorCode;
  }
  return out;
}

/** Depoimento como trafega na API */
export interface TestimonialDTO {
  id: string;
  createdAt: string;
  /** null = enviado como anônimo */
  name: string | null;
  relation: string | null;
  message: string;
  /** Idioma em que foi escrito (o original) */
  language: Lang;
  status: TestimonialStatus;
  /** Traduções automáticas para os outros idiomas (feitas ao aprovar; podem faltar) */
  translations: TestimonialTranslations;
}

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const moderationSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});


/** Troca de senha (obrigatória no primeiro acesso com a senha provisória) */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z.string().min(PASSWORD_MIN, 'passwordTooShort').max(200, 'passwordTooLong'),
  })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ['newPassword'], message: 'passwordSameAsCurrent' });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type PasswordErrorCode = 'passwordTooShort' | 'passwordTooLong' | 'passwordSameAsCurrent' | 'currentPasswordWrong';

export interface AdminDTO {
  email: string;
  /** true = entrou com a senha provisória e precisa criar a própria senha */
  mustChangePassword: boolean;
}

/** Formato padrão de erro da API */
export interface ApiErrorBody {
  error: { code: string; message: string; fields?: Record<string, string> };
}

/* ------------------------------------------------------------------ */
/* Contribuidores recorrentes                                          */
/* ------------------------------------------------------------------ */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** "2026-02-30" não existe: confere se a data é de verdade */
export function isRealIsoDate(s: string): boolean {
  if (!ISO_DATE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/**
 * Só os números, com o código do país. Números brasileiros digitados sem o
 * código (10 ou 11 dígitos, sem "+") ganham o 55 na frente.
 */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!raw.trim().startsWith('+') && (digits.length === 10 || digits.length === 11)) return `55${digits}`;
  return digits;
}

const contactText = z
  .string()
  .nullish()
  .transform((s) => (s ?? '').trim());

const emailCheck = z.email();

/**
 * Cadastro de contribuidor recorrente: a pessoa escolhe o valor, a primeira
 * data e de quantos em quantos meses quer ser lembrada, e o canal (e-mail ou
 * WhatsApp). Só o contato do canal escolhido é guardado.
 * A regra "a data não pode estar no passado" depende do dia de hoje e é
 * conferida no servidor (e no campo de data do site).
 */
export const newContributorSchema = z
  .object({
    name: trimmed.pipe(
      z.string().min(1, { message: 'nameRequired' }).max(CONTRIBUTOR_LIMITS.nameMax, { message: 'nameTooLong' }),
    ),
    channel: z.enum(REMINDER_CHANNELS, { message: 'channelInvalid' }),
    email: contactText.transform((s) => s.toLowerCase()),
    phone: contactText,
    amount: z
      .number({ message: 'amountInvalid' })
      .min(CONTRIBUTOR_LIMITS.amountMin, { message: 'amountTooLow' })
      .max(CONTRIBUTOR_LIMITS.amountMax, { message: 'amountTooHigh' }),
    currency: z.enum(CONTRIBUTION_CURRENCIES, { message: 'currencyInvalid' }),
    startDate: z.string({ message: 'startDateInvalid' }).refine(isRealIsoDate, { message: 'startDateInvalid' }),
    frequencyMonths: z
      .number({ message: 'frequencyInvalid' })
      .refine((n) => (REMINDER_FREQUENCIES as readonly number[]).includes(n), { message: 'frequencyInvalid' }),
    language: z.enum(LANGS, { message: 'languageInvalid' }),
    consent: z.literal(true, { message: 'consentRequired' }),
  })
  .refine(
    (v) =>
      v.channel !== 'email' ||
      (typeof v.email === 'string' && v.email.length <= CONTRIBUTOR_LIMITS.emailMax && emailCheck.safeParse(v.email).success),
    { path: ['email'], message: 'emailInvalid', when: () => true },
  )
  .refine(
    (v) => {
      if (v.channel !== 'whatsapp' || typeof v.phone !== 'string') return v.channel !== 'whatsapp';
      const n = normalizePhone(v.phone).length;
      return n >= CONTRIBUTOR_LIMITS.phoneMinDigits && n <= CONTRIBUTOR_LIMITS.phoneMaxDigits;
    },
    { path: ['phone'], message: 'phoneInvalid', when: () => true },
  )
  .transform((v) => ({
    name: v.name,
    channel: v.channel,
    email: v.channel === 'email' ? v.email : null,
    phone: v.channel === 'whatsapp' ? normalizePhone(v.phone) : null,
    amountCents: Math.round(v.amount * 100),
    currency: v.currency,
    startDate: v.startDate,
    frequencyMonths: v.frequencyMonths as ReminderFrequency,
    language: v.language,
  }));

export type NewContributorInput = z.input<typeof newContributorSchema>;
export type NewContributor = z.output<typeof newContributorSchema>;

/** Converte erros do zod em { campo: código } */
export function contributorErrors(error: z.ZodError): Partial<Record<string, ContributorErrorCode>> {
  const out: Partial<Record<string, ContributorErrorCode>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && !out[field]) out[field] = issue.message as ContributorErrorCode;
  }
  return out;
}

/** Link de "parar de receber" que vai em cada lembrete */
export const unsubscribeSchema = z.object({
  id: z.string().min(1).max(64),
  token: z.string().min(1).max(128),
});

/** Contribuidor como aparece no /admin (só administradores veem os contatos) */
export interface ContributorDTO {
  id: string;
  createdAt: string;
  name: string;
  channel: ReminderChannel;
  email: string | null;
  /** Só números, com o código do país (ex.: 5581999999999) */
  phone: string | null;
  amountCents: number;
  currency: ContributionCurrency;
  /** Primeira data escolhida (AAAA-MM-DD) */
  startDate: string;
  frequencyMonths: ReminderFrequency;
  language: Lang;
  /** Próximo lembrete (AAAA-MM-DD, horário de Pernambuco) */
  nextReminderOn: string;
  lastRemindedAt: string | null;
  /** true = o dia já chegou e o lembrete ainda não saiu */
  due: boolean;
  /** Texto pronto do lembrete (para enviar à mão, se precisar) */
  reminder: { subject: string; text: string };
}
