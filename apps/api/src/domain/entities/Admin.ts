export interface Admin {
  id: string;
  email: string;
  passwordHash: string;
  /** Senha provisória: precisa ser trocada no primeiro acesso */
  mustChangePassword: boolean;
}
