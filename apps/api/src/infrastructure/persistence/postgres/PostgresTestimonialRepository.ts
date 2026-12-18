import type { Lang, TestimonialStatus, TestimonialTranslations } from '@iap/shared';
import type pg from 'pg';
import { Testimonial } from '../../../domain/entities/Testimonial';
import type { TestimonialRepository } from '../../../domain/repositories/TestimonialRepository';

interface Row {
  id: string;
  created_at: Date;
  name: string | null;
  relation: string | null;
  message: string;
  language: Lang;
  status: TestimonialStatus;
  reviewed_at: Date | null;
  translations: TestimonialTranslations | null;
}

const COLUMNS = 'id, created_at, name, relation, message, language, status, reviewed_at, translations';

const toEntity = (r: Row) =>
  Testimonial.restore({
    id: r.id,
    createdAt: r.created_at,
    name: r.name,
    relation: r.relation,
    message: r.message,
    language: r.language,
    status: r.status,
    reviewedAt: r.reviewed_at,
    translations: r.translations ?? {},
  });

export class PostgresTestimonialRepository implements TestimonialRepository {
  constructor(private readonly pool: pg.Pool) {}

  async save(t: Testimonial) {
    const p = t.toJSON();
    await this.pool.query(
      `insert into testimonials (${COLUMNS}) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       on conflict (id) do update
         set status = excluded.status, reviewed_at = excluded.reviewed_at, translations = excluded.translations`,
      [p.id, p.createdAt, p.name, p.relation, p.message, p.language, p.status, p.reviewedAt, JSON.stringify(p.translations)],
    );
  }

  async findById(id: string) {
    if (!UUID.test(id)) return null;
    const { rows } = await this.pool.query<Row>(`select ${COLUMNS} from testimonials where id = $1`, [id]);
    return rows[0] ? toEntity(rows[0]) : null;
  }

  async listByStatus(status: TestimonialStatus, limit = 500) {
    const { rows } = await this.pool.query<Row>(
      `select ${COLUMNS} from testimonials where status = $1 order by created_at desc limit $2`,
      [status, limit],
    );
    return rows.map(toEntity);
  }

  async delete(id: string) {
    if (!UUID.test(id)) return false;
    const res = await this.pool.query('delete from testimonials where id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
