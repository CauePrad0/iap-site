import { changePasswordSchema } from '@iap/shared';
import { UnauthorizedError, ValidationError } from '../../domain/errors';
import type { AdminRepository } from '../../domain/repositories/AdminRepository';
import type { PasswordHasher, TokenService } from '../../domain/services';

/**
 * O administrador troca a própria senha (obrigatório depois de entrar com a
 * senha provisória). Confere a senha atual e devolve uma sessão nova, já liberada.
 */
export class ChangeAdminPassword {
  constructor(
    private readonly admins: AdminRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async execute(adminId: string, input: unknown) {
    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'newPassword');
        fields[key] ??= key === 'currentPassword' ? 'currentPasswordWrong' : issue.message;
      }
      throw new ValidationError(fields);
    }

    const admin = await this.admins.findById(adminId);
    if (!admin) throw new UnauthorizedError();
    if (!(await this.hasher.verify(parsed.data.currentPassword, admin.passwordHash))) {
      throw new ValidationError({ currentPassword: 'currentPasswordWrong' });
    }

    await this.admins.updatePassword(admin.id, await this.hasher.hash(parsed.data.newPassword));
    return {
      token: this.tokens.sign({ sub: admin.id, email: admin.email }),
      admin: { email: admin.email, mustChangePassword: false },
    };
  }
}
