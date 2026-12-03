import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthenticateAdmin } from '../src/application/use-cases/AuthenticateAdmin';
import { DeleteTestimonial } from '../src/application/use-cases/DeleteTestimonial';
import { EnsureAdmin } from '../src/application/use-cases/EnsureAdmin';
import { ListPublicTestimonials } from '../src/application/use-cases/ListPublicTestimonials';
import { ListTestimonialsForModeration } from '../src/application/use-cases/ListTestimonialsForModeration';
import { ModerateTestimonial } from '../src/application/use-cases/ModerateTestimonial';
import { SubmitTestimonial } from '../src/application/use-cases/SubmitTestimonial';
import { MemoryAdminRepository } from '../src/infrastructure/persistence/memory/MemoryAdminRepository';
import { MemoryTestimonialRepository } from '../src/infrastructure/persistence/memory/MemoryTestimonialRepository';
import { HmacTokenService } from '../src/infrastructure/security/HmacTokenService';
import { ScryptPasswordHasher } from '../src/infrastructure/security/ScryptPasswordHasher';
import { systemClock, uuidGenerator } from '../src/infrastructure/system';
import { createApp } from '../src/interfaces/http/app';

const valid = { name: 'Maria', relation: 'Vizinha', message: 'Um depoimento com mais de vinte caracteres.', language: 'pt', consent: true };

async function setup({ rateLimit = false } = {}) {
  const testimonials = new MemoryTestimonialRepository();
  const admins = new MemoryAdminRepository();
  const hasher = new ScryptPasswordHasher(1024);
  const tokens = new HmacTokenService('test-secret', 3600);
  await new EnsureAdmin(admins, hasher).execute('admin@iap.test', 'senha-segura');
  const app = createApp({
    useCases: {
      submitTestimonial: new SubmitTestimonial(testimonials, uuidGenerator, systemClock),
      listPublicTestimonials: new ListPublicTestimonials(testimonials),
      listForModeration: new ListTestimonialsForModeration(testimonials),
      moderateTestimonial: new ModerateTestimonial(testimonials, systemClock),
      deleteTestimonial: new DeleteTestimonial(testimonials),
      authenticateAdmin: new AuthenticateAdmin(admins, hasher, tokens),
    },
    tokens,
    options: { secureCookies: false, sessionHours: 1, trustProxy: 0, disableRateLimit: !rateLimit },
  });
  return { app, testimonials };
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
    const res = await request(ctx.app).post('/api/testimonials').send({ name: ' ', message: 'curto', language: 'xx', consent: false });
    expect(res.status).toBe(422);
    expect(res.body.error.fields).toMatchObject({
      name: 'nameRequired',
      message: 'messageTooShort',
      language: 'languageInvalid',
      consent: 'consentRequired',
    });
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

  it('logout encerra a sessão no navegador', async () => {
    const { app } = await setup();
    const res = await request(app).delete('/api/admin/session').expect(204);
    expect(String(res.headers['set-cookie'])).toMatch(/iap_session=;/);
  });
});
