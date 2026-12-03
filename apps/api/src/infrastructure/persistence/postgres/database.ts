import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

export function createPool(connectionString: string, ssl: boolean) {
  if (!connectionString) throw new Error('DATA_DRIVER=postgres exige DATABASE_URL.');
  return new pg.Pool({ connectionString, ssl: ssl ? { rejectUnauthorized: false } : undefined, max: 5 });
}

/** O banco pode demorar a subir (Docker, plano gratuito "acordando"): tenta por ~60 s */
async function connectWithRetry(pool: pg.Pool, attempts = 30) {
  for (let i = 1; ; i++) {
    try {
      return await pool.connect();
    } catch (err) {
      if (i >= attempts) throw err;
      console.warn(`[db] banco indisponível, nova tentativa em 2 s (${i}/${attempts})`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

/** Pasta migrations/(funciona tanto em src/ com tsx quanto em dist/ compilado) */
function migrationsDir() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [path.resolve(here, '../../../../migrations'), path.resolve(here, '../migrations')];
  return process.env.MIGRATIONS_DIR || candidates.find((c) => existsSync(c)) || candidates[0]!;
}

/**
 * Aplica os arquivos .sql de migrations/ que ainda não rodaram (em ordem alfabética).
 * Cada migration roda em uma transação e fica registrada em schema_migrations.
 */
export async function migrate(pool: pg.Pool, dir = migrationsDir()) {
  const client = await connectWithRetry(pool);
  try {
    await client.query('select pg_advisory_lock(727001)'); // evita duas instâncias migrando juntas
    await client.query('create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())');
    const done = new Set((await client.query<{ name: string }>('select name from schema_migrations')).rows.map((r) => r.name));
    const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
    for (const file of files) {
      if (done.has(file)) continue;
      const sql = await readFile(path.join(dir, file), 'utf8');
      await client.query('begin');
      try {
        await client.query(sql);
        await client.query('insert into schema_migrations (name) values ($1)', [file]);
        await client.query('commit');
        console.log(`[db] migration aplicada: ${file}`);
      } catch (err) {
        await client.query('rollback');
        throw err;
      }
    }
  } finally {
    await client.query('select pg_advisory_unlock(727001)').catch(() => {});
    client.release();
  }
}
