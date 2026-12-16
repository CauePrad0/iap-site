/**
 * Composition root: escolhe as implementações (memória ou Postgres),
 * injeta nos casos de uso e sobe o servidor HTTP.
 */
import { env } from './infrastructure/config/env';
import { AuthenticateAdmin } from './application/use-cases/AuthenticateAdmin';
import { ChangeAdminPassword } from './application/use-cases/ChangeAdminPassword';
import { DeleteTestimonial } from './application/use-cases/DeleteTestimonial';
import { EnsureAdmin } from './application/use-cases/EnsureAdmin';
import { ListPublicTestimonials } from './application/use-cases/ListPublicTestimonials';
import { ListTestimonialsForModeration } from './application/use-cases/ListTestimonialsForModeration';
import { ModerateTestimonial } from './application/use-cases/ModerateTestimonial';
import { SubmitTestimonial } from './application/use-cases/SubmitTestimonial';
import { createRepositories } from './infrastructure/persistence';
import { HmacTokenService } from './infrastructure/security/HmacTokenService';
import { ScryptPasswordHasher } from './infrastructure/security/ScryptPasswordHasher';
import { systemClock, uuidGenerator } from './infrastructure/system';
import { createApp } from './interfaces/http/app';

async function main() {
  const { testimonials, admins, close } = await createRepositories(env);
  const hasher = new ScryptPasswordHasher();
  const tokens = new HmacTokenService(env.sessionSecret, env.sessionHours * 3600);

  const ensureAdmin = new EnsureAdmin(admins, hasher);

  // Administradores convidados (ADMIN_INVITES): entram com a senha provisória e criam a própria
  if (env.adminInvites.length) {
    if (!env.adminInvitePassword) {
      console.warn('[admin] ADMIN_INVITES definido sem ADMIN_INVITE_PASSWORD: nenhum convite foi criado.');
    } else {
      for (const email of env.adminInvites) {
        const admin = await ensureAdmin.execute(email, env.adminInvitePassword, { temporary: true });
        if (admin.mustChangePassword) console.log(`[admin] Convite ativo: ${admin.email} (troca de senha pendente)`);
      }
    }
  }

  // Administrador inicial vindo do .env (ADMIN_EMAIL / ADMIN_PASSWORD)
  if (env.adminEmail && env.adminPassword) {
    await ensureAdmin.execute(env.adminEmail, env.adminPassword);
    if (!env.isProduction && !process.env.ADMIN_PASSWORD) {
      console.warn(`[dev] Admin de desenvolvimento: ${env.adminEmail} / ${env.adminPassword} (defina ADMIN_EMAIL e ADMIN_PASSWORD no .env)`);
    }
  }

  const app = createApp({
    useCases: {
      submitTestimonial: new SubmitTestimonial(testimonials, uuidGenerator, systemClock),
      listPublicTestimonials: new ListPublicTestimonials(testimonials),
      listForModeration: new ListTestimonialsForModeration(testimonials),
      moderateTestimonial: new ModerateTestimonial(testimonials, systemClock),
      deleteTestimonial: new DeleteTestimonial(testimonials),
      authenticateAdmin: new AuthenticateAdmin(admins, hasher, tokens),
      changeAdminPassword: new ChangeAdminPassword(admins, hasher, tokens),
    },
    tokens,
    options: {
      secureCookies: env.isProduction,
      sessionHours: env.sessionHours,
      trustProxy: env.trustProxy,
      webDist: env.webDist,
      storage: env.dataDriver,
    },
  });

  const server = app.listen(env.port, () => {
    console.log(`[api] http://localhost:${env.port}  ·  dados: ${env.dataDriver}${env.webDist ? '  ·  servindo o site' : ''}`);
  });

  const shutdown = () => {
    server.close(() => close().finally(() => process.exit(0)));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
