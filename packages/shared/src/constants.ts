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

/* ------------------------------------------------------------------ */
/* Contribuidores recorrentes (lembretes de contribuição)              */
/* ------------------------------------------------------------------ */

/** Por onde a pessoa quer receber os lembretes */
export const REMINDER_CHANNELS = ['email', 'whatsapp'] as const;
export type ReminderChannel = (typeof REMINDER_CHANNELS)[number];

/** BRL = Pix (Brasil) · USD = Zelle (Estados Unidos) */
export const CONTRIBUTION_CURRENCIES = ['BRL', 'USD'] as const;
export type ContributionCurrency = (typeof CONTRIBUTION_CURRENCIES)[number];

/** De quantos em quantos meses o lembrete é enviado */
export const REMINDER_FREQUENCIES = [1, 2, 3, 6, 12] as const;
export type ReminderFrequency = (typeof REMINDER_FREQUENCIES)[number];

/** Limites — iguais às restrições (CHECK) da tabela no banco */
export const CONTRIBUTOR_LIMITS = {
  nameMax: 80,
  emailMax: 254,
  phoneMinDigits: 10,
  phoneMaxDigits: 15,
  amountMin: 1,
  amountMax: 1_000_000,
  /** A primeira data pode ser marcada até 1 ano à frente */
  startMaxDaysAhead: 366,
} as const;

/** Códigos de erro de validação do cadastro (o site traduz cada um) */
export type ContributorErrorCode =
  | 'nameRequired'
  | 'nameTooLong'
  | 'channelInvalid'
  | 'emailInvalid'
  | 'phoneInvalid'
  | 'amountInvalid'
  | 'amountTooLow'
  | 'amountTooHigh'
  | 'currencyInvalid'
  | 'startDateInvalid'
  | 'startDateInPast'
  | 'startDateTooFar'
  | 'frequencyInvalid'
  | 'languageInvalid'
  | 'consentRequired';

/** Fuso da Instituição: as datas dos lembretes seguem o dia em Pernambuco */
export const INSTITUTION_TIME_ZONE = 'America/Recife';
