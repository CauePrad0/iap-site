/**
 * Contrato compartilhado entre o site (apps/web) e a API (apps/api):
 * tipos, limites e regras de validação dos depoimentos e do login.
 * Mudou uma regra aqui? Ela vale nos dois lados.
 */
import { z } from 'zod';

export * from './constants';
import {
  LANGS,
  LIMITS,
  PASSWORD_MIN,
  type Lang,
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
