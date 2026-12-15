import type pg from 'pg';
import type { Admin } from '../../../domain/entities/Admin';
import type { AdminRepository } from '../../../domain/repositories/AdminRepository';

interface Row {
  id: string;
  email: string;
  password_hash: string;
  must_change_password: boolean;
}

const COLS = 'id, email, password_hash, must_change_password';
const toAdmin = (r: Row): Admin => ({ id: r.id, email: r.email, passwordHash: r.password_hash, mustChangePassword: r.must_change_password });

export class PostgresAdminRepository implements AdminRepository {
  constructor(private readonly pool: pg.Pool) {}

  async findByEmail(email: string) {
    const { rows } = await this.pool.query<Row>(`select ${COLS} from admins where email = $1`, [email.toLowerCase()]);
    return rows[0] ? toAdmin(rows[0]) : null;
  }

  async findById(id: string) {
    const { rows } = await this.pool.query<Row>(`select ${COLS} from admins where id = $1`, [id]);
    return rows[0] ? toAdmin(rows[0]) : null;
  }

  async upsert(email: string, passwordHash: string, { mustChangePassword = false } = {}) {
    const { rows } = await this.pool.query<Row>(
      `insert into admins (email, password_hash, must_change_password) values ($1, $2, $3)
       on conflict (email) do update
         set password_hash = excluded.password_hash, must_change_password = excluded.must_change_password
       returning ${COLS}`,
      [email.toLowerCase(), passwordHash, mustChangePassword],
    );
    return toAdmin(rows[0]!);
  }

  async updatePassword(id: string, passwordHash: string) {
    await this.pool.query('update admins set password_hash = $2, must_change_password = false where id = $1', [id, passwordHash]);
  }
}
