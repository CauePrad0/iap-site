/**
 * Composition root: escolhe as implementações (memória ou Postgres),
 * injeta nos casos de uso e sobe o servidor HTTP.
 */
import { env } from './infrastructure/config/env';
import { AuthenticateAdmin } from './application/use-cases/AuthenticateAdmin';
import { ChangeAdminPassword } from './application/use-cases/ChangeAdminPassword';
import {
  DeleteContributor,
  ListContributors,
  MarkContributorReminded,
  RegisterContributor,
  SendDueReminders,
  UnsubscribeContributor,
} from './application/use-cases/Contributors';
import { DeleteTestimonial } from './application/use-cases/DeleteTestimonial';
import { EnsureAdmin } from './application/use-cases/EnsureAdmin';
import { ListPublicTestimonials } from './application/use-cases/ListPublicTestimonials';
import { ListTestimonialsForModeration } from './application/use-cases/ListTestimonialsForModeration';
import { ModerateTestimonial } from './application/use-cases/ModerateTestimonial';
import { SubmitTestimonial } from './application/use-cases/SubmitTestimonial';
import { TranslateTestimonial } from './application/use-cases/TranslateTestimonial';
import { INSTITUTION_TIME_ZONE, type ReminderChannel } from '@iap/shared';
import type { ReminderSender } from './domain/services';
import { ConsoleReminderSender } from './infrastructure/notifications/ConsoleReminderSender';
import { SmtpEmailSender } from './infrastructure/notifications/SmtpEmailSender';
import { WhatsAppCloudSender } from './infrastructure/notifications/WhatsAppCloudSender';
import { createRepositories } from './infrastructure/persistence';
import { HmacUnsubscribeTokens } from './infrastructure/security/HmacUnsubscribeTokens';
import { HmacTokenService } from './infrastructure/security/HmacTokenService';
import { ScryptPasswordHasher } from './infrastructure/security/ScryptPasswordHasher';
import { systemClock, uuidGenerator } from './infrastructure/system';
import { DeepLTranslator } from './infrastructure/translation/DeepLTranslator';
import { createApp } from './interfaces/http/app';

async function main() {
  const { testimonials, admins, contributors, close } = await createRepositories(env);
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

  // Tradução automática dos depoimentos (DEEPL_API_KEY). Sem chave: só o original.
  const translate = new TranslateTestimonial(env.deeplApiKey ? new DeepLTranslator(env.deeplApiKey) : null);
  if (env.deeplApiKey) {
    translate
      .backfill(testimonials)
      .then((n) => n && console.log(`[tradução] ${n} depoimento(s) aprovado(s) traduzido(s)`))
      .catch((err) => console.warn('[tradução] falha ao traduzir os depoimentos já aprovados:', err.message));
  }

  // Lembretes de contribuição: e-mail (SMTP) e WhatsApp (Meta). Canal sem
  // configuração: em produção fica para envio manual no /admin; em dev, terminal.
  const unsubscribeTokens = new HmacUnsubscribeTokens(env.sessionSecret);
  const reminderSettings = { siteUrl: env.siteUrl, timeZone: INSTITUTION_TIME_ZONE };
  const senders: Partial<Record<ReminderChannel, ReminderSender>> = {};
  if (env.smtp.host && env.smtp.from) senders.email = new SmtpEmailSender(env.smtp);
  if (env.whatsapp.token && env.whatsapp.phoneNumberId) senders.whatsapp = new WhatsAppCloudSender(env.whatsapp);
  if (!env.isProduction) {
    senders.email ??= new ConsoleReminderSender();
    senders.whatsapp ??= new ConsoleReminderSender();
  }
  console.log(
    `[lembretes] e-mail: ${env.smtp.host ? 'SMTP' : env.isProduction ? 'manual (/admin)' : 'terminal'} · WhatsApp: ${senders.whatsapp instanceof WhatsAppCloudSender ? 'Meta' : env.isProduction ? 'manual (/admin)' : 'terminal'}`,
  );
  const sendReminders = new SendDueReminders(contributors, senders, unsubscribeTokens, systemClock, {
    ...reminderSettings,
    sendFromHour: env.reminderHour,
  });
  const runReminders = () =>
    sendReminders
      .execute()
      .then((r) => (r.sent || r.failed) && console.log(`[lembretes] enviados: ${r.sent} · falhas: ${r.failed} · manuais: ${r.manual}`))
      .catch((err) => console.warn('[lembretes] erro na rodada:', err.message));
  setTimeout(runReminders, 10_000).unref();
  setInterval(runReminders, 15 * 60_000).unref(); // confere a cada 15 minutos

  const app = createApp({
    useCases: {
      submitTestimonial: new SubmitTestimonial(testimonials, uuidGenerator, systemClock),
      listPublicTestimonials: new ListPublicTestimonials(testimonials),
      listForModeration: new ListTestimonialsForModeration(testimonials),
      moderateTestimonial: new ModerateTestimonial(testimonials, systemClock, translate),
      deleteTestimonial: new DeleteTestimonial(testimonials),
      authenticateAdmin: new AuthenticateAdmin(admins, hasher, tokens),
      changeAdminPassword: new ChangeAdminPassword(admins, hasher, tokens),
      registerContributor: new RegisterContributor(contributors, uuidGenerator, systemClock, reminderSettings),
      unsubscribeContributor: new UnsubscribeContributor(contributors, unsubscribeTokens),
      listContributors: new ListContributors(contributors, unsubscribeTokens, systemClock, reminderSettings),
      deleteContributor: new DeleteContributor(contributors),
      markContributorReminded: new MarkContributorReminded(contributors, systemClock, reminderSettings),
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
