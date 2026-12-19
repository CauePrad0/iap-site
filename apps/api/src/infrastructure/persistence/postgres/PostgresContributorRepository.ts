import type { ContributionCurrency, Lang, ReminderChannel, ReminderFrequency } from '@iap/shared';
import type pg from 'pg';
import { Contributor } from '../../../domain/entities/Contributor';
import type { ContributorRepository } from '../../../domain/repositories/ContributorRepository';

interface Row {
  id: string;
  created_at: Date;
  name: string;
  channel: ReminderChannel;
  email: string | null;
  phone: string | null;
  amount_cents: number;
  currency: ContributionCurrency;
  start_date: string;
  frequency_months: number;
  language: Lang;
  next_reminder_on: string;
  last_reminded_at: Date | null;
}

// Datas como texto (AAAA-MM-DD): evita o driver converter para horário local
const SELECT = `select id, created_at, name, channel, email, phone, amount_cents, currency,
  to_char(start_date, 'YYYY-MM-DD') as start_date, frequency_months, language,
  to_char(next_reminder_on, 'YYYY-MM-DD') as next_reminder_on, last_reminded_at
  from contributors`;

const toEntity = (r: Row) =>
  Contributor.restore({
    id: r.id,
    createdAt: r.created_at,
    name: r.name,
    channel: r.channel,
    email: r.email,
    phone: r.phone,
    amountCents: r.amount_cents,
    currency: r.currency,
    startDate: r.start_date,
    frequencyMonths: r.frequency_months as ReminderFrequency,
    language: r.language,
    nextReminderOn: r.next_reminder_on,
    lastRemindedAt: r.last_reminded_at,
  });

export class PostgresContributorRepository implements ContributorRepository {
  constructor(private readonly pool: pg.Pool) {}

  async save(c: Contributor) {
    const p = c.toJSON();
    await this.pool.query(
      `insert into contributors (id, created_at, name, channel, email, phone, amount_cents, currency,
         start_date, frequency_months, language, next_reminder_on, last_reminded_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       on conflict (id) do update
         set next_reminder_on = excluded.next_reminder_on, last_reminded_at = excluded.last_reminded_at`,
      [p.id, p.createdAt, p.name, p.channel, p.email, p.phone, p.amountCents, p.currency, p.startDate, p.frequencyMonths, p.language, p.nextReminderOn, p.lastRemindedAt],
    );
  }

  async findById(id: string) {
    if (!UUID.test(id)) return null;
    const { rows } = await this.pool.query<Row>(`${SELECT} where id = $1`, [id]);
    return rows[0] ? toEntity(rows[0]) : null;
  }

  async list(limit = 1000) {
    const { rows } = await this.pool.query<Row>(`${SELECT} order by next_reminder_on, name limit $1`, [limit]);
    return rows.map(toEntity);
  }

  async listDue(today: string) {
    const { rows } = await this.pool.query<Row>(`${SELECT} where next_reminder_on <= $1::date order by next_reminder_on`, [today]);
    return rows.map(toEntity);
  }

  async delete(id: string) {
    if (!UUID.test(id)) return false;
    const res = await this.pool.query('delete from contributors where id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
