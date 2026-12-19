import type { Contributor } from '../entities/Contributor';

/** Porta de persistência dos contribuidores recorrentes */
export interface ContributorRepository {
  save(contributor: Contributor): Promise<void>;
  findById(id: string): Promise<Contributor | null>;
  /** Todos, do próximo lembrete mais próximo para o mais distante */
  list(limit?: number): Promise<Contributor[]>;
  /** Quem tem lembrete marcado para hoje ou antes */
  listDue(today: string): Promise<Contributor[]>;
  delete(id: string): Promise<boolean>;
}
