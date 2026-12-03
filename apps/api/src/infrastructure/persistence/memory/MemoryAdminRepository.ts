import { randomUUID } from 'node:crypto';
import type { Admin } from '../../../domain/entities/Admin';
import type { AdminRepository } from '../../../domain/repositories/AdminRepository';

export class MemoryAdminRepository implements AdminRepository {
  private readonly byEmail = new Map<string, Admin>();

  async findByEmail(email: string) {
    return this.byEmail.get(email.toLowerCase()) ?? null;
  }

  async upsert(email: string, passwordHash: string) {
    const key = email.toLowerCase();
    const admin = { id: this.byEmail.get(key)?.id ?? randomUUID(), email: key, passwordHash };
    this.byEmail.set(key, admin);
    return admin;
  }
}
