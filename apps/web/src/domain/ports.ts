/**
 * Portas (interfaces) que a aplicação usa para falar com o mundo externo.
 * As implementações ficam em infrastructure/ (hoje: HTTP para a API Node).
 */
import type { NewTestimonialInput } from '@iap/shared';
import type { Admin, Testimonial, TestimonialStatus } from './types';

export interface TestimonialGateway {
  listApproved(): Promise<Testimonial[]>;
  submit(input: NewTestimonialInput & { website?: string }): Promise<void>;
}

export interface AdminGateway {
  currentAdmin(): Promise<Admin | null>;
  signIn(email: string, password: string): Promise<Admin>;
  signOut(): Promise<void>;
  changePassword(currentPassword: string, newPassword: string): Promise<Admin>;
  list(status: TestimonialStatus): Promise<Testimonial[]>;
  moderate(id: string, status: 'approved' | 'rejected'): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface ServerInfoGateway {
  /** "memory" = dados de demonstração que somem ao reiniciar o servidor */
  storage(): Promise<'memory' | 'postgres' | 'unknown'>;
}

/** Erros que a interface sabe explicar */
export class GatewayError extends Error {
  constructor(
    public readonly kind: 'validation' | 'unauthorized' | 'rate_limited' | 'not_found' | 'network' | 'server',
    public readonly fields?: Record<string, string>,
  ) {
    super(kind);
  }
}
