/** Portas para serviços técnicos usados pelos casos de uso */
import type { Lang } from '@iap/shared';
import type { ContributorProps } from '../entities/Contributor';

export interface PasswordHasher {
  hash(plain: string): Promise<string>;
  verify(plain: string, hash: string): Promise<boolean>;
}

export interface SessionPayload {
  sub: string;
  email: string;
  /** Sessão aberta com a senha provisória */
  mcp?: boolean;
}

export interface TokenService {
  sign(payload: SessionPayload): string;
  verify(token: string): SessionPayload | null;
}

export interface IdGenerator {
  next(): string;
}

/** Tradução automática de textos (ex.: DeepL) */
export interface Translator {
  /** Traduz vários textos de uma vez, mantendo a ordem */
  translate(texts: string[], from: Lang, to: Lang): Promise<string[]>;
}

export interface Clock {
  now(): Date;
}

/** Mensagem de lembrete já pronta, no idioma da pessoa */
export interface ReminderMessage {
  subject: string;
  text: string;
  /** Dados soltos (para modelos de mensagem do WhatsApp) */
  params: { name: string; amount: string; frequency: string; unsubscribeUrl: string };
}

/** Envia um lembrete por um canal (e-mail, WhatsApp...) */
export interface ReminderSender {
  send(to: ContributorProps, message: ReminderMessage): Promise<void>;
}

/** Link assinado para a pessoa parar de receber os lembretes */
export interface UnsubscribeTokens {
  create(contributorId: string): string;
  verify(contributorId: string, token: string): boolean;
}
