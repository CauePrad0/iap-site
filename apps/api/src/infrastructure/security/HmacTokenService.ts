import { createHmac, timingSafeEqual } from 'node:crypto';
import type { SessionPayload, TokenService } from '../../domain/services';

/** Token de sessão assinado com HMAC-SHA256 (formato JWT HS256) */
export class HmacTokenService implements TokenService {
  constructor(
    private readonly secret: string,
    private readonly ttlSeconds: number,
    private readonly now: () => number = () => Date.now(),
  ) {}

  sign(payload: SessionPayload): string {
    const iat = Math.floor(this.now() / 1000);
    const header = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = b64(JSON.stringify({ ...payload, iat, exp: iat + this.ttlSeconds }));
    return `${header}.${body}.${this.signature(`${header}.${body}`)}`;
  }

  verify(token: string): SessionPayload | null {
    const [header, body, sig] = token.split('.');
    if (!header || !body || !sig) return null;
    const expected = Buffer.from(this.signature(`${header}.${body}`));
    const given = Buffer.from(sig);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
    try {
      const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
      if (typeof data.exp !== 'number' || data.exp * 1000 < this.now()) return null;
      return { sub: String(data.sub), email: String(data.email), ...(data.mcp === true ? { mcp: true } : {}) };
    } catch {
      return null;
    }
  }

  private signature(input: string) {
    return createHmac('sha256', this.secret).update(input).digest('base64url');
  }
}

const b64 = (s: string) => Buffer.from(s).toString('base64url');
