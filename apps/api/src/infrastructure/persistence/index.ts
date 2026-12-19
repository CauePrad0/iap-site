import type { AdminRepository } from '../../domain/repositories/AdminRepository';
import type { ContributorRepository } from '../../domain/repositories/ContributorRepository';
import type { TestimonialRepository } from '../../domain/repositories/TestimonialRepository';
import { MemoryAdminRepository } from './memory/MemoryAdminRepository';
import { MemoryContributorRepository } from './memory/MemoryContributorRepository';
import { MemoryTestimonialRepository } from './memory/MemoryTestimonialRepository';
import { exampleContributors, exampleTestimonials } from './memory/seed';

export interface Repositories {
  testimonials: TestimonialRepository;
  admins: AdminRepository;
  contributors: ContributorRepository;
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
    const { PostgresContributorRepository } = await import('./postgres/PostgresContributorRepository');
    const pool = createPool(cfg.databaseUrl, cfg.databaseSsl);
    await migrate(pool);
    return {
      testimonials: new PostgresTestimonialRepository(pool),
      admins: new PostgresAdminRepository(pool),
      contributors: new PostgresContributorRepository(pool),
      close: () => pool.end(),
    };
  }
  return {
    testimonials: new MemoryTestimonialRepository(exampleTestimonials),
    admins: new MemoryAdminRepository(),
    contributors: new MemoryContributorRepository(exampleContributors(new Date())),
    close: async () => {},
  };
}
