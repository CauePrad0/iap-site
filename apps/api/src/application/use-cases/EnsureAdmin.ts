import { PASSWORD_MIN } from '@iap/shared/constants';
import type { AdminRepository } from '../../domain/repositories/AdminRepository';
import type { PasswordHasher } from '../../domain/services';

/**
 * Cria (ou atualiza a senha de) um administrador — usado no boot e no script create-admin.
 * temporary = senha provisória: a pessoa precisa criar a própria senha no primeiro acesso.
 */
export class EnsureAdmin {
  constructor(
    private readonly admins: AdminRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(email: string, password: string, { overwrite = false, temporary = false } = {}) {
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error(`E-mail inválido: ${email}`);
    if (password.length < PASSWORD_MIN) throw new Error(`A senha precisa ter pelo menos ${PASSWORD_MIN} caracteres.`);
    const existing = await this.admins.findByEmail(normalized);
    if (existing && !overwrite) return existing;
    return this.admins.upsert(normalized, await this.hasher.hash(password), { mustChangePassword: temporary });
  }
}
