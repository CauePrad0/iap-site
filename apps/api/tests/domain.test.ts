import { describe, expect, it } from 'vitest';
import { Testimonial } from '../src/domain/entities/Testimonial';
import { HmacTokenService } from '../src/infrastructure/security/HmacTokenService';
import { ScryptPasswordHasher } from '../src/infrastructure/security/ScryptPasswordHasher';

describe('Testimonial', () => {
  const base = { id: '1', name: 'Ana', relation: null, message: 'x'.repeat(30), language: 'pt' as const };

  it('nasce pendente e não público', () => {
    const t = Testimonial.submit(base, new Date());
    expect(t.status).toBe('pending');
    expect(t.isPublic).toBe(false);
  });

  it('aprovar torna público e registra a revisão', () => {
    const t = Testimonial.submit(base, new Date());
    const now = new Date('2026-01-01');
    t.approve(now);
    expect(t.isPublic).toBe(true);
    expect(t.toJSON().reviewedAt).toEqual(now);
  });

  it('nunca guarda tradução para o próprio idioma original', () => {
    const t = Testimonial.submit(base, new Date());
    t.setTranslations({ pt: { message: 'x', relation: null }, en: { message: 'y', relation: null } });
    expect(Object.keys(t.translations)).toEqual(['en']);
  });
});

describe('segurança', () => {
  it('scrypt verifica a senha certa e recusa a errada', async () => {
    const h = new ScryptPasswordHasher(1024);
    const hash = await h.hash('senha-forte-123');
    expect(await h.verify('senha-forte-123', hash)).toBe(true);
    expect(await h.verify('outra', hash)).toBe(false);
    expect(await h.verify('x', 'lixo')).toBe(false);
  });

  it('token assinado: válido, adulterado e expirado', () => {
    let now = Date.now();
    const tokens = new HmacTokenService('segredo', 60, () => now);
    const token = tokens.sign({ sub: 'a', email: 'a@b.c' });
    expect(tokens.verify(token)).toEqual({ sub: 'a', email: 'a@b.c' });
    expect(tokens.verify(token.slice(0, -2) + 'xx')).toBeNull();
    expect(new HmacTokenService('outro', 60).verify(token)).toBeNull();
    now += 61_000;
    expect(tokens.verify(token)).toBeNull();
  });
});
