/**
 * Constantes e tipos do contrato SEM dependências (sem zod): o site importa
 * daqui ('@iap/shared/constants') para não carregar o validador no pacote
 * principal. As regras de validação ficam em index.ts.
 */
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
  | 'languageInvalid';

/** Traduções automáticas de um depoimento, por idioma (só os que não são o original) */
export type TestimonialTranslations = Partial<Record<Lang, { message: string; relation: string | null }>>;

/** Senhas de administrador: mínimo de caracteres */
export const PASSWORD_MIN = 10;
