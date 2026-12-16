import { randomUUID } from 'node:crypto';
import type { Admin } from '../../../domain/entities/Admin';
import type { AdminRepository } from '../../../domain/repositories/AdminRepository';

export class MemoryAdminRepository implements AdminRepository {
  private readonly byEmail = new Map<string, Admin>();

  async findByEmail(email: string) {
    return this.byEmail.get(email.toLowerCase()) ?? null;
  }

  async findById(id: string) {
    return [...this.byEmail.values()].find((a) => a.id === id) ?? null;
  }

  async upsert(email: string, passwordHash: string, { mustChangePassword = false } = {}) {
    const key = email.toLowerCase();
    const admin: Admin = { id: this.byEmail.get(key)?.id ?? randomUUID(), email: key, passwordHash, mustChangePassword };
    this.byEmail.set(key, admin);
    return admin;
  }

  async updatePassword(id: string, passwordHash: string) {
    const admin = await this.findById(id);
    if (admin) this.byEmail.set(admin.email, { ...admin, passwordHash, mustChangePassword: false });
  }
}
