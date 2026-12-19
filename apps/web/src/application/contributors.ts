/**
 * Cadastro de contribuidores recorrentes no site. Valida com as MESMAS regras
 * da API (@iap/shared) antes de enviar.
 */
import type { ContributorErrorCode, NewContributorInput } from '@iap/shared';
import { GatewayError, type ContributorGateway } from '../domain/ports';

export type RegisterResult =
  | { ok: true }
  | { ok: false; reason: 'invalid'; fields: Partial<Record<string, ContributorErrorCode>> }
  | { ok: false; reason: 'tooSoon' | 'failed' };

export class RegisterContributor {
  constructor(private readonly gateway: ContributorGateway) {}

  /** O validador só é baixado na hora de enviar (não pesa para quem só lê) */
  async validate(input: NewContributorInput) {
    const { newContributorSchema, contributorErrors } = await import('@iap/shared');
    const parsed = newContributorSchema.safeParse(input);
    return parsed.success ? {} : contributorErrors(parsed.error);
  }

  async execute(input: NewContributorInput, honeypot = ''): Promise<RegisterResult> {
    const fields = await this.validate(input);
    if (Object.keys(fields).length) return { ok: false, reason: 'invalid', fields };
    try {
      await this.gateway.register({ ...input, website: honeypot });
      return { ok: true };
    } catch (err) {
      if (err instanceof GatewayError && err.kind === 'validation')
        return { ok: false, reason: 'invalid', fields: (err.fields ?? {}) as Record<string, ContributorErrorCode> };
      if (err instanceof GatewayError && err.kind === 'rate_limited') return { ok: false, reason: 'tooSoon' };
      return { ok: false, reason: 'failed' };
    }
  }
}

/** Link "parar de receber" que vai em cada lembrete */
export class UnsubscribeContributor {
  constructor(private readonly gateway: ContributorGateway) {}

  async execute(id: string, token: string): Promise<'done' | 'invalid' | 'failed'> {
    try {
      await this.gateway.unsubscribe(id, token);
      return 'done';
    } catch (err) {
      return err instanceof GatewayError && (err.kind === 'not_found' || err.kind === 'validation') ? 'invalid' : 'failed';
    }
  }
}
