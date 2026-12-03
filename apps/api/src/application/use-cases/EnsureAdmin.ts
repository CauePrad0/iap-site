import type { AdminRepository } from '../../domain/repositories/AdminRepository';
import type { PasswordHasher } from '../../domain/services';

/** Cria (ou atualiza a senha de) um administrador — usado no boot e no script create-admin */
export class EnsureAdmin {
  constructor(
    private readonly admins: AdminRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(email: string, password: string, { overwrite = false } = {}) {
    const normalized = email.trim().toLowerCase();
    if (password.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.');
    const existing = await this.admins.findByEmail(normalized);
    if (existing && !overwrite) return existing;
    return this.admins.upsert(normalized, await this.hasher.hash(password));
  }
}
