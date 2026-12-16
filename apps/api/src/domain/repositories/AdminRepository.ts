import type { Admin } from '../entities/Admin';

export interface AdminRepository {
  findByEmail(email: string): Promise<Admin | null>;
  findById(id: string): Promise<Admin | null>;
  /** Cria ou troca a senha de um administrador */
  upsert(email: string, passwordHash: string, opts?: { mustChangePassword?: boolean }): Promise<Admin>;
  /** Grava a nova senha escolhida pelo próprio administrador */
  updatePassword(id: string, passwordHash: string): Promise<void>;
}
