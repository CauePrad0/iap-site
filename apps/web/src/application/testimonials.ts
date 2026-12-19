/**
 * Casos de uso de depoimentos no site. Validam com as MESMAS regras da API
 * (@iap/shared) antes de enviar, e falam com o servidor só pelas portas.
 */
import type { NewTestimonialInput, TestimonialErrorCode } from '@iap/shared';
import { GatewayError, type AdminGateway, type TestimonialGateway } from '../domain/ports';
import type { TestimonialStatus } from '../domain/types';

export type SubmitResult =
  | { ok: true }
  | { ok: false; reason: 'invalid'; fields: Partial<Record<string, TestimonialErrorCode>> }
  | { ok: false; reason: 'tooSoon' | 'failed' };

export class SubmitTestimonial {
  constructor(private readonly gateway: TestimonialGateway) {}

  /**
   * Só valida (para mostrar os erros sem enviar). O validador é baixado
   * apenas aqui, na hora de enviar, para não pesar no celular de quem só lê.
   */
  async validate(input: NewTestimonialInput) {
    const { newTestimonialSchema, testimonialErrors } = await import('@iap/shared');
    const parsed = newTestimonialSchema.safeParse(input);
    return parsed.success ? {} : testimonialErrors(parsed.error);
  }

  async execute(input: NewTestimonialInput, honeypot = ''): Promise<SubmitResult> {
    const fields = await this.validate(input);
    if (Object.keys(fields).length) return { ok: false, reason: 'invalid', fields };
    try {
      await this.gateway.submit({ ...input, website: honeypot });
      return { ok: true };
    } catch (err) {
      if (err instanceof GatewayError && err.kind === 'validation')
        return { ok: false, reason: 'invalid', fields: (err.fields ?? {}) as Record<string, TestimonialErrorCode> };
      if (err instanceof GatewayError && err.kind === 'rate_limited') return { ok: false, reason: 'tooSoon' };
      return { ok: false, reason: 'failed' };
    }
  }
}

export class ListApprovedTestimonials {
  constructor(private readonly gateway: TestimonialGateway) {}
  execute() {
    return this.gateway.listApproved();
  }
}

/** Moderação no /admin */
export class ModerationService {
  constructor(private readonly gateway: AdminGateway) {}
  currentAdmin = () => this.gateway.currentAdmin();
  signIn = (email: string, password: string) => this.gateway.signIn(email, password);
  signOut = () => this.gateway.signOut();
  changePassword = (currentPassword: string, newPassword: string) => this.gateway.changePassword(currentPassword, newPassword);
  list = (status: TestimonialStatus) => this.gateway.list(status);
  approve = (id: string) => this.gateway.moderate(id, 'approved');
  reject = (id: string) => this.gateway.moderate(id, 'rejected');
  remove = (id: string) => this.gateway.remove(id);
  listContributors = () => this.gateway.listContributors();
  removeContributor = (id: string) => this.gateway.removeContributor(id);
  markContributorReminded = (id: string) => this.gateway.markContributorReminded(id);
}
