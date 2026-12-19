import type { AdminGateway, ContributorGateway, ServerInfoGateway, TestimonialGateway } from '../../domain/ports';
import { GatewayError } from '../../domain/ports';
import type { Admin, Contributor, Testimonial } from '../../domain/types';
import { api } from '../http/apiClient';

export class HttpTestimonialGateway implements TestimonialGateway {
  async listApproved() {
    return (await api<{ testimonials: Testimonial[] }>('/testimonials')).testimonials;
  }
  async submit(input: Parameters<TestimonialGateway['submit']>[0]) {
    await api('/testimonials', { method: 'POST', body: input });
  }
}

export class HttpContributorGateway implements ContributorGateway {
  async register(input: Parameters<ContributorGateway['register']>[0]) {
    await api('/contributors', { method: 'POST', body: input });
  }
  async unsubscribe(id: string, token: string) {
    await api('/contributors/unsubscribe', { method: 'POST', body: { id, token } });
  }
}

export class HttpAdminGateway implements AdminGateway {
  async currentAdmin() {
    try {
      return (await api<{ admin: Admin }>('/admin/session')).admin;
    } catch (err) {
      if (err instanceof GatewayError && err.kind === 'unauthorized') return null;
      throw err;
    }
  }
  async signIn(email: string, password: string) {
    return (await api<{ admin: Admin }>('/admin/session', { method: 'POST', body: { email, password } })).admin;
  }
  async changePassword(currentPassword: string, newPassword: string) {
    return (await api<{ admin: Admin }>('/admin/password', { method: 'POST', body: { currentPassword, newPassword } })).admin;
  }
  async signOut() {
    await api('/admin/session', { method: 'DELETE' });
  }
  async list(status: Testimonial['status']) {
    return (await api<{ testimonials: Testimonial[] }>(`/admin/testimonials?status=${status}`)).testimonials;
  }
  async moderate(id: string, status: 'approved' | 'rejected') {
    await api(`/admin/testimonials/${encodeURIComponent(id)}`, { method: 'PATCH', body: { status } });
  }
  async remove(id: string) {
    await api(`/admin/testimonials/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }
  async listContributors() {
    return (await api<{ contributors: Contributor[] }>('/admin/contributors')).contributors;
  }
  async removeContributor(id: string) {
    await api(`/admin/contributors/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }
  async markContributorReminded(id: string) {
    await api(`/admin/contributors/${encodeURIComponent(id)}/reminded`, { method: 'POST', body: {} });
  }
}

export class HttpServerInfoGateway implements ServerInfoGateway {
  private cached?: Promise<'memory' | 'postgres' | 'unknown'>;
  storage() {
    this.cached ??= api<{ storage?: 'memory' | 'postgres' }>('/health')
      .then((r) => r.storage ?? 'unknown')
      .catch(() => 'unknown' as const);
    return this.cached;
  }
}
