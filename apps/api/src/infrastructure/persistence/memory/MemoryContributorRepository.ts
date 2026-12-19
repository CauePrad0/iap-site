import { Contributor, type ContributorProps } from '../../../domain/entities/Contributor';
import type { ContributorRepository } from '../../../domain/repositories/ContributorRepository';

/** Contribuidores em memória (modo de desenvolvimento). Somem ao reiniciar a API. */
export class MemoryContributorRepository implements ContributorRepository {
  private readonly items = new Map<string, ContributorProps>();

  constructor(seed: ContributorProps[] = []) {
    for (const s of seed) this.items.set(s.id, { ...s });
  }

  async save(c: Contributor) {
    this.items.set(c.id, c.toJSON());
  }

  async findById(id: string) {
    const p = this.items.get(id);
    return p ? Contributor.restore(p) : null;
  }

  async list(limit = 1000) {
    return [...this.items.values()]
      .sort((a, b) => a.nextReminderOn.localeCompare(b.nextReminderOn) || a.name.localeCompare(b.name))
      .slice(0, limit)
      .map((p) => Contributor.restore(p));
  }

  async listDue(today: string) {
    return (await this.list()).filter((c) => c.isDue(today));
  }

  async delete(id: string) {
    return this.items.delete(id);
  }
}
