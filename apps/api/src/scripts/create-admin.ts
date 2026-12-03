/**
 * Cria um administrador (ou troca a senha de um existente) no banco.
 *   npm run create-admin -- email@exemplo.org "senha-forte"
 * Precisa de DATA_DRIVER=postgres e DATABASE_URL no .env.
 */
import { env } from '../infrastructure/config/env';
import { EnsureAdmin } from '../application/use-cases/EnsureAdmin';
import { createRepositories } from '../infrastructure/persistence';
import { ScryptPasswordHasher } from '../infrastructure/security/ScryptPasswordHasher';

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error('Uso: npm run create-admin -- email@exemplo.org "senha-com-8+-caracteres"');
  process.exit(1);
}
if (env.dataDriver !== 'postgres') {
  console.error('Este comando grava no banco: use DATA_DRIVER=postgres e DATABASE_URL no .env.');
  process.exit(1);
}

const repos = await createRepositories(env);
try {
  const admin = await new EnsureAdmin(repos.admins, new ScryptPasswordHasher()).execute(email, password, { overwrite: true });
  console.log(`Administrador pronto: ${admin.email}`);
} finally {
  await repos.close();
}
