import { CONTRIBUTOR_LIMITS, contributorErrors, newContributorSchema, unsubscribeSchema, type ContributorDTO, type ReminderChannel } from '@iap/shared';
import { Contributor } from '../../domain/entities/Contributor';
import { NotFoundError, ValidationError } from '../../domain/errors';
import type { ContributorRepository } from '../../domain/repositories/ContributorRepository';
import type { Clock, IdGenerator, ReminderSender, UnsubscribeTokens } from '../../domain/services';
import { addDays, localDateTime } from '../../domain/values/dates';
import { buildReminder } from '../reminders/message';

/** O que os casos de uso de contribuidores precisam saber do ambiente */
export interface ReminderSettings {
  siteUrl: string;
  timeZone: string;
}

/** Link de "parar de receber" (página do site que confirma o pedido) */
function unsubscribeUrl(settings: ReminderSettings, tokens: UnsubscribeTokens, id: string) {
  const q = new URLSearchParams({ id, token: tokens.create(id) });
  return `${settings.siteUrl}/lembretes/cancelar?${q}`;
}

/** Público: cadastro para receber lembretes de contribuição */
export class RegisterContributor {
  constructor(
    private readonly repo: ContributorRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
    private readonly settings: ReminderSettings,
  ) {}

  async execute(input: unknown): Promise<void> {
    const parsed = newContributorSchema.safeParse(input);
    if (!parsed.success) throw new ValidationError(contributorErrors(parsed.error) as Record<string, string>);

    const now = this.clock.now();
    const today = localDateTime(now, this.settings.timeZone).date;
    const { startDate } = parsed.data;
    // Um dia de folga: quem está em outro fuso pode estar "um dia atrás"
    if (startDate < addDays(today, -1)) throw new ValidationError({ startDate: 'startDateInPast' });
    if (startDate > addDays(today, CONTRIBUTOR_LIMITS.startMaxDaysAhead)) throw new ValidationError({ startDate: 'startDateTooFar' });

    await this.repo.save(Contributor.register({ id: this.ids.next(), ...parsed.data }, now));
  }
}

/** Público: a pessoa clicou em "parar de receber" no lembrete. Os dados são apagados. */
export class UnsubscribeContributor {
  constructor(
    private readonly repo: ContributorRepository,
    private readonly tokens: UnsubscribeTokens,
  ) {}

  async execute(input: unknown): Promise<void> {
    const parsed = unsubscribeSchema.safeParse(input);
    if (!parsed.success || !this.tokens.verify(parsed.data.id, parsed.data.token)) throw new NotFoundError('Cadastro');
    // Já apagado antes (clicou duas vezes)? Tudo bem: o resultado é o mesmo.
    await this.repo.delete(parsed.data.id);
  }
}

/** Admin: lista com o texto pronto de cada lembrete */
export class ListContributors {
  constructor(
    private readonly repo: ContributorRepository,
    private readonly tokens: UnsubscribeTokens,
    private readonly clock: Clock,
    private readonly settings: ReminderSettings,
  ) {}

  async execute(): Promise<ContributorDTO[]> {
    const today = localDateTime(this.clock.now(), this.settings.timeZone).date;
    return (await this.repo.list()).map((c) => {
      const p = c.toJSON();
      const reminder = buildReminder(p, { siteUrl: this.settings.siteUrl, unsubscribeUrl: unsubscribeUrl(this.settings, this.tokens, p.id) });
      return {
        id: p.id,
        createdAt: p.createdAt.toISOString(),
        name: p.name,
        channel: p.channel,
        email: p.email,
        phone: p.phone,
        amountCents: p.amountCents,
        currency: p.currency,
        startDate: p.startDate,
        frequencyMonths: p.frequencyMonths,
        language: p.language,
        nextReminderOn: p.nextReminderOn,
        lastRemindedAt: p.lastRemindedAt?.toISOString() ?? null,
        due: c.isDue(today),
        reminder: { subject: reminder.subject, text: reminder.text },
      };
    });
  }
}

export class DeleteContributor {
  constructor(private readonly repo: ContributorRepository) {}
  async execute(id: string) {
    if (!(await this.repo.delete(id))) throw new NotFoundError('Cadastro');
  }
}

/** Admin: enviou o lembrete à mão (ex.: WhatsApp sem envio automático) → agenda o próximo */
export class MarkContributorReminded {
  constructor(
    private readonly repo: ContributorRepository,
    private readonly clock: Clock,
    private readonly settings: ReminderSettings,
  ) {}

  async execute(id: string) {
    const c = await this.repo.findById(id);
    if (!c) throw new NotFoundError('Cadastro');
    const now = this.clock.now();
    c.markReminded(now, localDateTime(now, this.settings.timeZone).date);
    await this.repo.save(c);
  }
}

/**
 * Tarefa periódica: envia os lembretes do dia pelos canais configurados.
 * Canal sem envio automático (ex.: WhatsApp sem conta Business) fica
 * "pendente" no /admin para alguém enviar à mão.
 */
export class SendDueReminders {
  constructor(
    private readonly repo: ContributorRepository,
    private readonly senders: Partial<Record<ReminderChannel, ReminderSender>>,
    private readonly tokens: UnsubscribeTokens,
    private readonly clock: Clock,
    private readonly settings: ReminderSettings & { sendFromHour: number },
    private readonly log: (msg: string) => void = (m) => console.warn(m),
  ) {}

  async execute(): Promise<{ sent: number; failed: number; manual: number }> {
    const now = this.clock.now();
    const { date: today, hour } = localDateTime(now, this.settings.timeZone);
    const result = { sent: 0, failed: 0, manual: 0 };
    if (hour < this.settings.sendFromHour) return result; // ninguém recebe lembrete de madrugada

    for (const c of await this.repo.listDue(today)) {
      const sender = this.senders[c.channel];
      if (!sender) {
        result.manual++;
        continue;
      }
      const p = c.toJSON();
      try {
        await sender.send(p, buildReminder(p, { siteUrl: this.settings.siteUrl, unsubscribeUrl: unsubscribeUrl(this.settings, this.tokens, p.id) }));
        c.markReminded(now, today);
        await this.repo.save(c);
        result.sent++;
      } catch (err) {
        result.failed++; // tenta de novo na próxima rodada
        this.log(`[lembretes] falha ao enviar (${p.channel}) para o cadastro ${p.id}: ${(err as Error).message}`);
      }
    }
    return result;
  }
}
