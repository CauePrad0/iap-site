import type { AdminRepository } from '../../domain/repositories/AdminRepository';
import type { TestimonialRepository } from '../../domain/repositories/TestimonialRepository';
import { MemoryAdminRepository } from './memory/MemoryAdminRepository';
import { MemoryTestimonialRepository } from './memory/MemoryTestimonialRepository';
import { exampleTestimonials } from './memory/seed';

export interface Repositories {
  testimonials: TestimonialRepository;
  admins: AdminRepository;
  close: () => Promise<void>;
}

/** Escolhe a persistência pelo DATA_DRIVER: "memory" (padrão) ou "postgres" */
export async function createRepositories(cfg: {
  dataDriver: 'memory' | 'postgres';
  databaseUrl: string;
  databaseSsl: boolean;
}): Promise<Repositories> {
  if (cfg.dataDriver === 'postgres') {
    // Import dinâmico: o driver do Postgres só é carregado quando usado
    const { createPool, migrate } = await import('./postgres/database');
    const { PostgresTestimonialRepository } = await import('./postgres/PostgresTestimonialRepository');
    const { PostgresAdminRepository } = await import('./postgres/PostgresAdminRepository');
    const pool = createPool(cfg.databaseUrl, cfg.databaseSsl);
    await migrate(pool);
    return {
      testimonials: new PostgresTestimonialRepository(pool),
      admins: new PostgresAdminRepository(pool),
      close: () => pool.end(),
    };
  }
  return {
    testimonials: new MemoryTestimonialRepository(exampleTestimonials),
    admins: new MemoryAdminRepository(),
    close: async () => {},
  };
}
