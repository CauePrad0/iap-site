import type { Admin } from '../entities/Admin';

export interface AdminRepository {
  findByEmail(email: string): Promise<Admin | null>;
  /** Cria ou troca a senha de um administrador */
  upsert(email: string, passwordHash: string): Promise<Admin>;
}
