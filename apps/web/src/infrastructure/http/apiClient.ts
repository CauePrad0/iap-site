import type { ApiErrorBody } from '@iap/shared';
import { GatewayError } from '../../domain/ports';

/**
 * Cliente HTTP da API. Em desenvolvimento o Vite repassa /api para o
 * servidor Node; em produção o próprio servidor Node entrega o site e a API.
 */
const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '';

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method: init.method ?? 'GET',
      credentials: 'include',
      headers: init.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new GatewayError('network');
  }

  if (res.status === 204) return undefined as T;
  const data = (await res.json().catch(() => null)) as (T & Partial<ApiErrorBody>) | null;
  if (res.ok) return data as T;

  switch (res.status) {
    case 401:
      throw new GatewayError('unauthorized');
    case 404:
      throw new GatewayError('not_found');
    case 422:
      throw new GatewayError('validation', data?.error?.fields);
    case 429:
      throw new GatewayError('rate_limited');
    default:
      throw new GatewayError('server');
  }
}
