import { createHmac, timingSafeEqual } from 'node:crypto';
import type { UnsubscribeTokens } from '../../domain/services';

/**
 * Assina o link de "parar de receber" com uma chave derivada do SESSION_SECRET
 * (rótulo próprio: um token de descadastro nunca serve como login e vice-versa).
 * Só quem recebeu o lembrete tem o link certo para o próprio cadastro.
 */
export class HmacUnsubscribeTokens implements UnsubscribeTokens {
  private readonly key: Buffer;

  constructor(secret: string) {
    this.key = createHmac('sha256', secret).update('iap:unsubscribe:v1').digest();
  }

  create(contributorId: string): string {
    return createHmac('sha256', this.key).update(contributorId).digest('base64url');
  }

  verify(contributorId: string, token: string): boolean {
    const expected = Buffer.from(this.create(contributorId));
    const given = Buffer.from(token);
    return expected.length === given.length && timingSafeEqual(expected, given);
  }
}
