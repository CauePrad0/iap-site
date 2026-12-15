/**
 * Cria administradores (ou troca a senha de um existente) no banco.
 *
 *   npm run create-admin -- email@exemplo.org "senha-forte"
 *   npm run create-admin -- --provisoria "senha-provisoria" ana@x.org bia@x.org ...
 *
 * Com --provisoria, cada pessoa entra com a senha provisória e é obrigada a
 * criar a própria senha no primeiro acesso. Quem já existe não é alterado.
 * Precisa de DATA_DRIVER=postgres e DATABASE_URL no .env.
 */
import { env } from '../infrastructure/config/env';
import { EnsureAdmin } from '../application/use-cases/EnsureAdmin';
import { createRepositories } from '../infrastructure/persistence';
import { ScryptPasswordHasher } from '../infrastructure/security/ScryptPasswordHasher';

const args = process.argv.slice(2);
const temporary = args[0] === '--provisoria';
const usage = [
  'Uso:',
  '  npm run create-admin -- email@exemplo.org "senha-com-8+-caracteres"',
  '  npm run create-admin -- --provisoria "senha-provisoria" email1@x.org email2@x.org',
].join('\n');

let jobs: { email: string; password: string }[];
if (temporary) {
  const [, password, ...emails] = args;
  if (!password || emails.length === 0) {
    console.error(usage);
    process.exit(1);
  }
  jobs = emails.map((email) => ({ email, password }));
} else {
  const [email, password] = args;
  if (!email || !password) {
    console.error(usage);
    process.exit(1);
  }
  jobs = [{ email, password }];
}

if (env.dataDriver !== 'postgres') {
  console.error('Este comando grava no banco: use DATA_DRIVER=postgres e DATABASE_URL no .env.');
  process.exit(1);
}

const repos = await createRepositories(env);
try {
  const ensure = new EnsureAdmin(repos.admins, new ScryptPasswordHasher());
  for (const job of jobs) {
    const existing = await repos.admins.findByEmail(job.email.trim().toLowerCase());
    if (temporary && existing) {
      console.log(`Já existe (não alterado): ${existing.email}`);
      continue;
    }
    const admin = await ensure.execute(job.email, job.password, { overwrite: !temporary, temporary });
    console.log(`Administrador pronto: ${admin.email}${admin.mustChangePassword ? ' (vai criar a própria senha no primeiro acesso)' : ''}`);
  }
} finally {
  await repos.close();
}
