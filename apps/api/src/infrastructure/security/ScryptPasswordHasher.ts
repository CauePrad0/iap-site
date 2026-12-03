import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import type { PasswordHasher } from '../../domain/services';

const scryptAsync = (pw: string, salt: Buffer, len: number, opts: ScryptOptions) =>
  new Promise<Buffer>((resolve, reject) => scrypt(pw, salt, len, opts, (err, key) => (err ? reject(err) : resolve(key))));

const SEP = '$';

/** Senhas com scrypt (nativo do Node, sem dependências). Formato: scrypt$N$r$p$salt$hash */
export class ScryptPasswordHasher implements PasswordHasher {
  constructor(private readonly N = 16384) {}

  async hash(plain: string) {
    const salt = randomBytes(16);
    const key = await scryptAsync(plain, salt, 32, { N: this.N, r: 8, p: 1 });
    return ['scrypt', this.N, 8, 1, salt.toString('base64'), key.toString('base64')].join(SEP);
  }

  async verify(plain: string, stored: string) {
    const [alg, n, r, p, saltB64, hashB64] = stored.split(SEP);
    if (alg !== 'scrypt' || !saltB64 || !hashB64) return false;
    const expected = Buffer.from(hashB64, 'base64');
    if (expected.length === 0) return false;
    const key = await scryptAsync(plain, Buffer.from(saltB64, 'base64'), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    });
    return timingSafeEqual(expected, key);
  }
}
