import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthenticateAdmin } from '../src/application/use-cases/AuthenticateAdmin';
import { ChangeAdminPassword } from '../src/application/use-cases/ChangeAdminPassword';
import {
  DeleteContributor,
  ListContributors,
  MarkContributorReminded,
  RegisterContributor,
  UnsubscribeContributor,
} from '../src/application/use-cases/Contributors';
import { DeleteTestimonial } from '../src/application/use-cases/DeleteTestimonial';
import { EnsureAdmin } from '../src/application/use-cases/EnsureAdmin';
import { ListPublicTestimonials } from '../src/application/use-cases/ListPublicTestimonials';
import { ListTestimonialsForModeration } from '../src/application/use-cases/ListTestimonialsForModeration';
import { ModerateTestimonial } from '../src/application/use-cases/ModerateTestimonial';
import { SubmitTestimonial } from '../src/application/use-cases/SubmitTestimonial';
import { TranslateTestimonial } from '../src/application/use-cases/TranslateTestimonial';
import type { Translator } from '../src/domain/services';
import { MemoryAdminRepository } from '../src/infrastructure/persistence/memory/MemoryAdminRepository';
import { MemoryContributorRepository } from '../src/infrastructure/persistence/memory/MemoryContributorRepository';
import { HmacUnsubscribeTokens } from '../src/infrastructure/security/HmacUnsubscribeTokens';
import { MemoryTestimonialRepository } from '../src/infrastructure/persistence/memory/MemoryTestimonialRepository';
import { HmacTokenService } from '../src/infrastructure/security/HmacTokenService';
import { ScryptPasswordHasher } from '../src/infrastructure/security/ScryptPasswordHasher';
import { systemClock, uuidGenerator } from '../src/infrastructure/system';
import { createApp } from '../src/interfaces/http/app';

const valid = { name: 'Maria', relation: 'Vizinha', message: 'Um depoimento com mais de vinte caracteres.', language: 'pt' };

/** Tradutor falso: prefixa o idioma de destino */
const fakeTranslator: Translator = { translate: async (texts, _from, to) => texts.map((t) => `[${to}] ${t}`) };
const brokenTranslator: Translator = { translate: async () => { throw new Error('fora do ar'); } };

async function setup({ rateLimit = false, translator = null as Translator | null } = {}) {
  const testimonials = new MemoryTestimonialRepository();
  const admins = new MemoryAdminRepository();
  const hasher = new ScryptPasswordHasher(1024);
  const tokens = new HmacTokenService('test-secret', 3600);
  const contributors = new MemoryContributorRepository();
  const unsubscribeTokens = new HmacUnsubscribeTokens('test-secret');
  const reminderSettings = { siteUrl: 'https://iaprado.test', timeZone: 'America/Recife' };
  await new EnsureAdmin(admins, hasher).execute('admin@iap.test', 'senha-segura');
  await new EnsureAdmin(admins, hasher).execute('convidada@iap.test', 'provisoria-123', { temporary: true });
  const app = createApp({
    useCases: {
      submitTestimonial: new SubmitTestimonial(testimonials, uuidGenerator, systemClock),
      listPublicTestimonials: new ListPublicTestimonials(testimonials),
      listForModeration: new ListTestimonialsForModeration(testimonials),
      moderateTestimonial: new ModerateTestimonial(testimonials, systemClock, new TranslateTestimonial(translator, () => {})),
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
    options: { secureCookies: false, sessionHours: 1, trustProxy: 0, disableRateLimit: !rateLimit },
  });
  return { app, testimonials, admins, contributors, unsubscribeTokens };
}

async function login(app: Awaited<ReturnType<typeof setup>>['app']) {
  const res = await request(app).post('/api/admin/session').send({ email: 'ADMIN@iap.test', password: 'senha-segura' });
  expect(res.status).toBe(200);
  return res.headers['set-cookie'] as unknown as string[];
}

describe('API de depoimentos', () => {
  let ctx: Awaited<ReturnType<typeof setup>>;
  beforeEach(async () => {
    ctx = await setup();
  });

  it('envio válido fica pendente e não aparece no público', async () => {
    const res = await request(ctx.app).post('/api/testimonials').send(valid);
    expect(res.status).toBe(202);
    const list = await request(ctx.app).get('/api/testimonials');
    expect(list.body.testimonials).toEqual([]);
    expect((await ctx.testimonials.listByStatus('pending')).length).toBe(1);
  });

  it('não deixa o público escolher o status', async () => {
    await request(ctx.app).post('/api/testimonials').send({ ...valid, status: 'approved' }).expect(202);
    expect((await ctx.testimonials.listByStatus('approved')).length).toBe(0);
  });

  it('valida campos e devolve códigos por campo', async () => {
    const res = await request(ctx.app).post('/api/testimonials').send({ name: ' ', message: 'curto', language: 'xx' });
    expect(res.status).toBe(422);
    expect(res.body.error.fields).toMatchObject({
      name: 'nameRequired',
      message: 'messageTooShort',
      language: 'languageInvalid',
    });
  });

  it('aceita depoimento anônimo e não guarda o nome', async () => {
    await request(ctx.app).post('/api/testimonials').send({ ...valid, anonymous: true }).expect(202);
    const [saved] = await ctx.testimonials.listByStatus('pending');
    expect(saved!.toJSON().name).toBeNull();
  });

  it('honeypot preenchido finge sucesso e não salva', async () => {
    await request(ctx.app).post('/api/testimonials').send({ ...valid, website: 'spam.com' }).expect(202);
    expect((await ctx.testimonials.listByStatus('pending')).length).toBe(0);
  });

  it('recusa formulário que não é JSON (CSRF)', async () => {
    await request(ctx.app).post('/api/testimonials').type('form').send(valid).expect(415);
  });

  it('limita envios por IP', async () => {
    const { app } = await setup({ rateLimit: true });
    for (let i = 0; i < 5; i++) await request(app).post('/api/testimonials').send(valid).expect(202);
    await request(app).post('/api/testimonials').send(valid).expect(429);
  });
});

describe('API de administração', () => {
  it('bloqueia sem login e com senha errada', async () => {
    const { app } = await setup();
    await request(app).get('/api/admin/testimonials').expect(401);
    await request(app).post('/api/admin/session').send({ email: 'admin@iap.test', password: 'errada' }).expect(401);
    await request(app).post('/api/admin/session').send({ email: 'ninguem@iap.test', password: 'x' }).expect(401);
  });

  it('envia cabeçalhos de segurança', async () => {
    const { app } = await setup();
    const res = await request(app).get('/api/health');
    expect(res.headers['content-security-policy']).toContain("script-src 'self'");
    expect(res.headers['strict-transport-security']).toBeTruthy();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['permissions-policy']).toContain('camera=()');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('cookie de sessão é httpOnly e SameSite=Strict', async () => {
    const { app } = await setup();
    const cookie = (await login(app))[0]!;
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
  });

  it('fluxo completo: enviar → aprovar → público → excluir', async () => {
    const { app } = await setup();
    await request(app).post('/api/testimonials').send(valid).expect(202);
    const cookie = await login(app);

    const pending = await request(app).get('/api/admin/testimonials?status=pending').set('Cookie', cookie).expect(200);
    const id = pending.body.testimonials[0].id;

    await request(app).patch(`/api/admin/testimonials/${id}`).set('Cookie', cookie).send({ status: 'approved' }).expect(204);
    const pub = await request(app).get('/api/testimonials').expect(200);
    expect(pub.body.testimonials).toHaveLength(1);
    expect(pub.body.testimonials[0]).toMatchObject({ name: 'Maria', language: 'pt', status: 'approved' });

    await request(app).delete(`/api/admin/testimonials/${id}`).set('Cookie', cookie).expect(204);
    await request(app).delete(`/api/admin/testimonials/${id}`).set('Cookie', cookie).expect(404);
    expect((await request(app).get('/api/testimonials')).body.testimonials).toHaveLength(0);
  });

  it('ao aprovar, traduz a mensagem e a relação para os outros idiomas', async () => {
    const { app } = await setup({ translator: fakeTranslator });
    await request(app).post('/api/testimonials').send(valid).expect(202);
    const cookie = await login(app);
    const id = (await request(app).get('/api/admin/testimonials?status=pending').set('Cookie', cookie)).body.testimonials[0].id;
    await request(app).patch(`/api/admin/testimonials/${id}`).set('Cookie', cookie).send({ status: 'approved' }).expect(204);
    const [pub] = (await request(app).get('/api/testimonials')).body.testimonials;
    expect(pub.message).toBe(valid.message); // o original não muda
    expect(pub.translations).toEqual({
      es: { message: `[es] ${valid.message}`, relation: '[es] Vizinha' },
      en: { message: `[en] ${valid.message}`, relation: '[en] Vizinha' },
    });
  });

  it('se a tradução falhar, aprova mesmo assim e mostra o original', async () => {
    const { app } = await setup({ translator: brokenTranslator });
    await request(app).post('/api/testimonials').send(valid).expect(202);
    const cookie = await login(app);
    const id = (await request(app).get('/api/admin/testimonials?status=pending').set('Cookie', cookie)).body.testimonials[0].id;
    await request(app).patch(`/api/admin/testimonials/${id}`).set('Cookie', cookie).send({ status: 'approved' }).expect(204);
    const [pub] = (await request(app).get('/api/testimonials')).body.testimonials;
    expect(pub).toMatchObject({ status: 'approved', translations: {} });
  });

  it('logout encerra a sessão no navegador', async () => {
    const { app } = await setup();
    const res = await request(app).delete('/api/admin/session').expect(204);
    expect(String(res.headers['set-cookie'])).toMatch(/iap_session=;/);
  });
});

describe('Convites: senha provisória no primeiro acesso', () => {
  const cookieOf = (res: request.Response) => res.headers['set-cookie'] as unknown as string[];

  it('quem entra com a senha provisória precisa criar a própria senha antes de moderar', async () => {
    const { app } = await setup();
    const login = await request(app).post('/api/admin/session').send({ email: 'convidada@iap.test', password: 'provisoria-123' });
    expect(login.status).toBe(200);
    expect(login.body.admin).toEqual({ email: 'convidada@iap.test', mustChangePassword: true });
    const cookie = cookieOf(login);

    expect((await request(app).get('/api/admin/session').set('Cookie', cookie)).body.admin.mustChangePassword).toBe(true);
    const blocked = await request(app).get('/api/admin/testimonials').set('Cookie', cookie);
    expect(blocked.status).toBe(403);
    expect(blocked.body.error.code).toBe('password_change_required');

    const changed = await request(app)
      .post('/api/admin/password')
      .set('Cookie', cookie)
      .send({ currentPassword: 'provisoria-123', newPassword: 'minha-senha-nova' });
    expect(changed.status).toBe(200);
    expect(changed.body.admin.mustChangePassword).toBe(false);

    const fresh = cookieOf(changed);
    expect((await request(app).get('/api/admin/testimonials').set('Cookie', fresh)).status).toBe(200);

    // A senha provisória deixa de funcionar; a nova funciona
    expect((await request(app).post('/api/admin/session').send({ email: 'convidada@iap.test', password: 'provisoria-123' })).status).toBe(401);
    const again = await request(app).post('/api/admin/session').send({ email: 'convidada@iap.test', password: 'minha-senha-nova' });
    expect(again.status).toBe(200);
    expect(again.body.admin.mustChangePassword).toBe(false);
  });

  it('recusa senha atual errada, senha curta e senha igual à provisória', async () => {
    const { app } = await setup();
    const login = await request(app).post('/api/admin/session').send({ email: 'convidada@iap.test', password: 'provisoria-123' });
    const cookie = cookieOf(login);
    const post = (body: object) => request(app).post('/api/admin/password').set('Cookie', cookie).send(body);

    const wrong = await post({ currentPassword: 'errada', newPassword: 'minha-senha-nova' });
    expect(wrong.status).toBe(422);
    expect(wrong.body.error.fields).toEqual({ currentPassword: 'currentPasswordWrong' });

    expect((await post({ currentPassword: 'provisoria-123', newPassword: 'curta' })).body.error.fields.newPassword).toBe('passwordTooShort');
    expect((await post({ currentPassword: 'provisoria-123', newPassword: 'provisoria-123' })).body.error.fields.newPassword).toBe('passwordSameAsCurrent');
  });

  it('trocar senha exige login', async () => {
    const { app } = await setup();
    const res = await request(app).post('/api/admin/password').send({ currentPassword: 'a', newPassword: 'b'.repeat(12) });
    expect(res.status).toBe(401);
  });

  it('administrador normal entra sem troca obrigatória', async () => {
    const { app } = await setup();
    const res = await request(app).post('/api/admin/session').send({ email: 'admin@iap.test', password: 'senha-segura' });
    expect(res.body.admin).toEqual({ email: 'admin@iap.test', mustChangePassword: false });
  });
});

/** Hoje em Pernambuco (AAAA-MM-DD) */
const todayRecife = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Recife' }).format(new Date());

const contributor = () => ({
  name: 'Joana',
  channel: 'whatsapp',
  phone: '(81) 99999-0000',
  email: 'nao-deve-ser-guardado@example.com',
  amount: 50,
  currency: 'BRL',
  startDate: todayRecife(),
  frequencyMonths: 1,
  language: 'pt',
  consent: true,
});

describe('API de contribuidores recorrentes', () => {
  let ctx: Awaited<ReturnType<typeof setup>>;
  beforeEach(async () => {
    ctx = await setup();
  });

  it('cadastra guardando só o contato do canal escolhido', async () => {
    await request(ctx.app).post('/api/contributors').send(contributor()).expect(202);
    const [c] = await ctx.contributors.list();
    expect(c!.toJSON()).toMatchObject({ name: 'Joana', channel: 'whatsapp', phone: '5581999990000', email: null, amountCents: 5000 });
  });

  it('valida campos e devolve códigos por campo', async () => {
    const res = await request(ctx.app)
      .post('/api/contributors')
      .send({ name: '', channel: 'email', email: 'x@', amount: 0, currency: 'EUR', startDate: '2026-02-30', frequencyMonths: 4, language: 'pt' });
    expect(res.status).toBe(422);
    expect(res.body.error.fields).toMatchObject({
      name: 'nameRequired',
      email: 'emailInvalid',
      amount: 'amountTooLow',
      currency: 'currencyInvalid',
      startDate: 'startDateInvalid',
      frequencyMonths: 'frequencyInvalid',
      consent: 'consentRequired',
    });
  });

  it('recusa data no passado e telefone curto', async () => {
    const past = await request(ctx.app).post('/api/contributors').send({ ...contributor(), startDate: '2020-01-10' });
    expect(past.body.error.fields).toEqual({ startDate: 'startDateInPast' });
    const phone = await request(ctx.app).post('/api/contributors').send({ ...contributor(), phone: '1234' });
    expect(phone.body.error.fields).toMatchObject({ phone: 'phoneInvalid' });
  });

  it('honeypot preenchido: responde ok e não salva', async () => {
    await request(ctx.app).post('/api/contributors').send({ ...contributor(), website: 'spam' }).expect(202);
    expect(await ctx.contributors.list()).toEqual([]);
  });

  it('lista, marca como lembrado e apaga só com login', async () => {
    await request(ctx.app).post('/api/contributors').send(contributor()).expect(202);
    expect((await request(ctx.app).get('/api/admin/contributors')).status).toBe(401);

    const cookie = await login(ctx.app);
    const list = await request(ctx.app).get('/api/admin/contributors').set('Cookie', cookie);
    const [c] = list.body.contributors;
    expect(c).toMatchObject({ name: 'Joana', due: true, nextReminderOn: todayRecife() });
    expect(c.reminder.text).toContain('R$');
    expect(c.reminder.text).toContain('05.564.028/0001-75');
    expect(c.reminder.text).toContain('https://iaprado.test/lembretes/cancelar?id=');

    await request(ctx.app).post(`/api/admin/contributors/${c.id}/reminded`).set('Cookie', cookie).send({}).expect(204);
    const after = await request(ctx.app).get('/api/admin/contributors').set('Cookie', cookie);
    expect(after.body.contributors[0].due).toBe(false);

    await request(ctx.app).delete(`/api/admin/contributors/${c.id}`).set('Cookie', cookie).expect(204);
    expect(await ctx.contributors.list()).toEqual([]);
  });

  it('descadastro exige o token certo e apaga os dados', async () => {
    await request(ctx.app).post('/api/contributors').send(contributor()).expect(202);
    const [c] = await ctx.contributors.list();
    await request(ctx.app).post('/api/contributors/unsubscribe').send({ id: c!.id, token: 'errado' }).expect(404);
    expect((await ctx.contributors.list()).length).toBe(1);
    const token = ctx.unsubscribeTokens.create(c!.id);
    await request(ctx.app).post('/api/contributors/unsubscribe').send({ id: c!.id, token }).expect(204);
    expect(await ctx.contributors.list()).toEqual([]);
  });
});
