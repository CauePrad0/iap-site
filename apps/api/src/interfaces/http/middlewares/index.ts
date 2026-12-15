import type { ApiErrorBody } from '@iap/shared';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { DomainError, InvalidCredentialsError, NotFoundError, PasswordChangeRequiredError, UnauthorizedError, ValidationError } from '../../../domain/errors';
import type { SessionPayload, TokenService } from '../../../domain/services';

export const SESSION_COOKIE = 'iap_session';

/** Lê um cookie do cabeçalho (sem dependência extra) */
export function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return undefined;
}

declare module 'express-serve-static-core' {
  interface Request {
    admin?: SessionPayload;
  }
}

/** Exige sessão de administrador válida */
export function requireAdmin(tokens: TokenService): RequestHandler {
  return (req, _res, next) => {
    const token = readCookie(req, SESSION_COOKIE);
    const session = token ? tokens.verify(token) : null;
    if (!session) return next(new UnauthorizedError());
    req.admin = session;
    next();
  };
}

/** Bloqueia a moderação enquanto a pessoa ainda usa a senha provisória */
export const requirePasswordChanged: RequestHandler = (req, _res, next) => {
  if (req.admin?.mcp) return next(new PasswordChangeRequiredError());
  next();
};

/**
 * Proteção simples contra CSRF: requisições que alteram dados precisam vir
 * como JSON (formulários de outros sites não conseguem enviar esse tipo
 * sem permissão CORS). O cookie também é SameSite=Strict.
 */
export const requireJson: RequestHandler = (req, res, next) => {
  if (['POST', 'PATCH', 'PUT'].includes(req.method) && !req.is('application/json')) {
    res.status(415).json(errorBody('unsupported_media_type', 'Envie JSON'));
    return;
  }
  next();
};

/** Limite de requisições por IP em janela fixa (memória do processo) */
export function rateLimit({ windowMs, max, disabled = false }: { windowMs: number; max: number; disabled?: boolean }): RequestHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }, windowMs).unref();

  return (req, res, next) => {
    if (disabled) return next();
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count++;
    if (entry.count > max) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      res.status(429).json(errorBody('too_many_requests', 'Muitas tentativas. Aguarde alguns minutos.'));
      return;
    }
    next();
  };
}

export function errorBody(code: string, message: string, fields?: Record<string, string>): ApiErrorBody {
  return { error: { code, message, ...(fields ? { fields } : {}) } };
}

/** Traduz erros de domínio em respostas HTTP */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ValidationError) return res.status(422).json(errorBody(err.code, err.message, err.fields));
  if (err instanceof NotFoundError) return res.status(404).json(errorBody(err.code, err.message));
  if (err instanceof InvalidCredentialsError || err instanceof UnauthorizedError)
    return res.status(401).json(errorBody(err.code, err.message));
  if (err instanceof PasswordChangeRequiredError) return res.status(403).json(errorBody(err.code, err.message));
  if (err instanceof DomainError) return res.status(400).json(errorBody(err.code, err.message));
  // Erros do leitor de JSON do Express (JSON inválido, corpo grande demais...)
  const status = (err as { status?: number })?.status;
  if (typeof status === 'number' && status >= 400 && status < 500)
    return res.status(status).json(errorBody('bad_request', 'Requisição inválida'));
  console.error(err);
  return res.status(500).json(errorBody('internal_error', 'Erro interno'));
}
