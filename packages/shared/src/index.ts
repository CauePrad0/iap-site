/**
 * Contrato compartilhado entre o site (apps/web) e a API (apps/api):
 * tipos, limites e regras de validação dos depoimentos e do login.
 * Mudou uma regra aqui? Ela vale nos dois lados.
 */
import { z } from 'zod';

export const LANGS = ['pt', 'es', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export const TESTIMONIAL_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type TestimonialStatus = (typeof TESTIMONIAL_STATUSES)[number];

/** Limites — iguais às restrições (CHECK) da tabela no banco */
export const LIMITS = {
  nameMax: 80,
  relationMax: 120,
  messageMin: 20,
  messageMax: 2000,
} as const;

/** Códigos de erro de validação (o site traduz cada um) */
export type TestimonialErrorCode =
  | 'nameRequired'
  | 'nameTooLong'
  | 'relationTooLong'
  | 'messageTooShort'
  | 'messageTooLong'
  | 'consentRequired'
  | 'languageInvalid';

const trimmed = z.string().transform((s) => s.trim());

export const newTestimonialSchema = z.object({
  name: trimmed.pipe(
    z.string().min(1, { message: 'nameRequired' }).max(LIMITS.nameMax, { message: 'nameTooLong' }),
  ),
  relation: z
    .string()
    .nullish()
    .transform((s) => (s ?? '').trim())
    .pipe(z.string().max(LIMITS.relationMax, { message: 'relationTooLong' }))
    .transform((s) => (s === '' ? null : s)),
  message: trimmed.pipe(
    z
      .string()
      .min(LIMITS.messageMin, { message: 'messageTooShort' })
      .max(LIMITS.messageMax, { message: 'messageTooLong' }),
  ),
  language: z.enum(LANGS, { message: 'languageInvalid' }),
  consent: z.literal(true, { message: 'consentRequired' }),
});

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
  name: string;
  relation: string | null;
  message: string;
  language: Lang;
  status: TestimonialStatus;
}

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const moderationSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});

/** Senhas de administrador: mínimo de caracteres */
export const PASSWORD_MIN = 10;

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
