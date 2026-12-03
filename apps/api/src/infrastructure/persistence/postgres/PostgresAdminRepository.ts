import type pg from 'pg';
import type { Admin } from '../../../domain/entities/Admin';
import type { AdminRepository } from '../../../domain/repositories/AdminRepository';

interface Row {
  id: string;
  email: string;
  password_hash: string;
}

const toAdmin = (r: Row): Admin => ({ id: r.id, email: r.email, passwordHash: r.password_hash });

export class PostgresAdminRepository implements AdminRepository {
  constructor(private readonly pool: pg.Pool) {}

  async findByEmail(email: string) {
    const { rows } = await this.pool.query<Row>('select id, email, password_hash from admins where email = $1', [email.toLowerCase()]);
    return rows[0] ? toAdmin(rows[0]) : null;
  }

  async upsert(email: string, passwordHash: string) {
    const { rows } = await this.pool.query<Row>(
      `insert into admins (email, password_hash) values ($1, $2)
       on conflict (email) do update set password_hash = excluded.password_hash
       returning id, email, password_hash`,
      [email.toLowerCase(), passwordHash],
    );
    return toAdmin(rows[0]!);
  }
}
