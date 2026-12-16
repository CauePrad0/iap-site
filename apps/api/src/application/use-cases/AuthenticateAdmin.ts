import { loginSchema, type AdminDTO } from '@iap/shared';
import { InvalidCredentialsError } from '../../domain/errors';
import type { AdminRepository } from '../../domain/repositories/AdminRepository';
import type { PasswordHasher, TokenService } from '../../domain/services';

/** Login do administrador → devolve um token de sessão */
export class AuthenticateAdmin {
  constructor(
    private readonly admins: AdminRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async execute(input: unknown): Promise<{ token: string; admin: AdminDTO }> {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) throw new InvalidCredentialsError();

    const admin = await this.admins.findByEmail(parsed.data.email);
    // Mesmo sem usuário, roda um verify para não revelar (pelo tempo) quais e-mails existem
    const ok = await this.hasher.verify(parsed.data.password, admin?.passwordHash ?? DUMMY_HASH);
    if (!admin || !ok) throw new InvalidCredentialsError();

    return {
      token: this.tokens.sign({ sub: admin.id, email: admin.email, ...(admin.mustChangePassword ? { mcp: true } : {}) }),
      admin: { email: admin.email, mustChangePassword: admin.mustChangePassword },
    };
  }
}

const DUMMY_HASH = 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
