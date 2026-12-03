// Gera dist/server.js (um único arquivo). O pacote @iap/shared é embutido;
// as demais dependências ficam em node_modules.
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const external = Object.keys(pkg.dependencies ?? {}).filter((d) => d !== '@iap/shared');

await build({
  entryPoints: ['src/main.ts', 'src/scripts/create-admin.ts'],
  outdir: 'dist',
  entryNames: '[name]',
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  sourcemap: true,
  external,
  banner: { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" },
});
// main.ts → server.js
import { renameSync } from 'node:fs';
renameSync('dist/main.js', 'dist/server.js');
renameSync('dist/main.js.map', 'dist/server.js.map');
console.log('API build → dist/server.js');
