import { describe, expect, it, vi } from 'vitest';
import { SendDueReminders } from '../src/application/use-cases/Contributors';
import { Contributor, type ContributorProps } from '../src/domain/entities/Contributor';
import type { ReminderSender } from '../src/domain/services';
import { addMonths, localDateTime } from '../src/domain/values/dates';
import { WhatsAppCloudSender } from '../src/infrastructure/notifications/WhatsAppCloudSender';
import { MemoryContributorRepository } from '../src/infrastructure/persistence/memory/MemoryContributorRepository';
import { HmacUnsubscribeTokens } from '../src/infrastructure/security/HmacUnsubscribeTokens';

const base: Omit<ContributorProps, 'createdAt' | 'nextReminderOn' | 'lastRemindedAt'> = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Joana',
  channel: 'email',
  email: 'joana@example.com',
  phone: null,
  amountCents: 5000,
  currency: 'BRL',
  startDate: '2027-01-31',
  frequencyMonths: 1,
  language: 'pt',
};

describe('datas dos lembretes', () => {
  it('mantém o dia escolhido e usa o último dia em meses mais curtos', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonths('2027-01-31', 2)).toBe('2027-03-31');
    expect(addMonths('2027-11-15', 3)).toBe('2028-02-15');
  });

  it('usa o dia e a hora de Pernambuco', () => {
    // 02:30 UTC = 23:30 do dia anterior em Recife (UTC−3)
    expect(localDateTime(new Date('2027-03-01T02:30:00Z'), 'America/Recife')).toEqual({ date: '2027-02-28', hour: 23 });
  });

  it('depois de um lembrete, agenda o próximo sem acumular atrasados', () => {
    const c = Contributor.register(base, new Date());
    c.markReminded(new Date(), '2027-04-10'); // servidor ficou parado: pula para depois de hoje
    expect(c.nextReminderOn).toBe('2027-04-30');
  });
});

describe('envio dos lembretes do dia', () => {
  const settings = { siteUrl: 'https://iaprado.test', timeZone: 'America/Recife', sendFromHour: 9 };
  const tokens = new HmacUnsubscribeTokens('segredo');
  const at = (iso: string) => ({ now: () => new Date(iso) });

  async function repoWith(...items: Partial<ContributorProps>[]) {
    const repo = new MemoryContributorRepository();
    for (const [i, it] of items.entries()) {
      await repo.save(Contributor.register({ ...base, id: `00000000-0000-4000-8000-00000000000${i}`, startDate: '2027-01-31', ...it }, new Date()));
    }
    return repo;
  }

  it('envia no dia, a partir das 9h, e agenda o próximo', async () => {
    const repo = await repoWith({});
    const send = vi.fn<ReminderSender['send']>(async () => {});
    const job = new SendDueReminders(repo, { email: { send } }, tokens, at('2027-01-31T13:00:00Z'), settings);
    expect(await job.execute()).toEqual({ sent: 1, failed: 0, manual: 0 });
    const [, message] = send.mock.calls[0]!;
    expect(message.subject).toContain('Instituição Ana Prado');
    expect(message.text).toContain('R$');
    expect(message.text).toContain('mensal');
    expect(message.text).not.toMatch(/doa[çr]/i);
    expect((await repo.list())[0]!.nextReminderOn).toBe('2027-02-28');
  });

  it('não envia de madrugada nem antes do dia', async () => {
    const send = vi.fn(async () => {});
    const early = new SendDueReminders(await repoWith({}), { email: { send } }, tokens, at('2027-01-31T10:00:00Z'), settings); // 7h
    expect((await early.execute()).sent).toBe(0);
    const before = new SendDueReminders(await repoWith({}), { email: { send } }, tokens, at('2027-01-30T15:00:00Z'), settings);
    expect((await before.execute()).sent).toBe(0);
    expect(send).not.toHaveBeenCalled();
  });

  it('canal sem envio automático fica para o /admin; falha tenta de novo depois', async () => {
    const repo = await repoWith({ channel: 'whatsapp', email: null, phone: '5581999990000' }, {});
    const failing: ReminderSender = { send: async () => { throw new Error('SMTP fora do ar'); } };
    const job = new SendDueReminders(repo, { email: failing }, tokens, at('2027-01-31T13:00:00Z'), settings, () => {});
    expect(await job.execute()).toEqual({ sent: 0, failed: 1, manual: 1 });
    expect((await repo.listDue('2027-01-31')).length).toBe(2);
  });

  it('lembrete em inglês para Zelle', async () => {
    const repo = await repoWith({ language: 'en', currency: 'USD', amountCents: 2500, frequencyMonths: 3 });
    const send = vi.fn<ReminderSender['send']>(async () => {});
    await new SendDueReminders(repo, { email: { send } }, tokens, at('2027-01-31T13:00:00Z'), settings).execute();
    const [, message] = send.mock.calls[0]!;
    expect(message.text).toContain('$25.00');
    expect(message.text).toContain('Zelle: contributions@iaprado.org');
    expect(message.text).toContain('quarterly');
    expect(message.text).not.toMatch(/donat/i);
  });
});

describe('WhatsApp (API da Meta)', () => {
  it('envia o modelo aprovado com as 4 variáveis no idioma da pessoa', async () => {
    const fetchFn = vi.fn(async () => new Response('{}', { status: 200 }));
    const sender = new WhatsAppCloudSender({ token: 'tk', phoneNumberId: '123', template: 'lembrete_contribuicao', apiVersion: 'v23.0' }, fetchFn as unknown as typeof fetch);
    const to = { ...Contributor.register({ ...base, channel: 'whatsapp', email: null, phone: '5581999990000', language: 'es' }, new Date()).toJSON() };
    await sender.send(to, { subject: '', text: '', params: { name: 'Joana', amount: 'R$ 50,00', frequency: 'mensual', unsubscribeUrl: 'https://x/y' } });
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://graph.facebook.com/v23.0/123/messages');
    const body = JSON.parse(String(init.body));
    expect(body.to).toBe('5581999990000');
    expect(body.template.language.code).toBe('es');
    expect(body.template.components[0].parameters.map((p: { text: string }) => p.text)).toEqual(['Joana', 'R$ 50,00', 'mensual', 'https://x/y']);
  });

  it('erro da Meta vira falha (para tentar de novo)', async () => {
    const sender = new WhatsAppCloudSender(
      { token: 'tk', phoneNumberId: '123', template: 't', apiVersion: 'v23.0' },
      (async () => new Response('{}', { status: 400 })) as unknown as typeof fetch,
    );
    const to = Contributor.register({ ...base, channel: 'whatsapp', email: null, phone: '5581999990000' }, new Date()).toJSON();
    await expect(sender.send(to, { subject: '', text: '', params: { name: '', amount: '', frequency: '', unsubscribeUrl: '' } })).rejects.toThrow('400');
  });
});
