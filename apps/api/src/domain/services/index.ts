/** Portas para serviços técnicos usados pelos casos de uso */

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

export interface Clock {
  now(): Date;
}
