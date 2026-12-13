// Production build: bundle src/ into js/ and assets/mermer/stone.js, stamp versions in index.html, copy the static site to dist/.
import { build } from 'esbuild';
import { rm, readFile, writeFile, cp, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);

await rm('js', { recursive: true, force: true });
await build({ entryPoints: ['src/app.js'], bundle: true, splitting: true, format: 'esm', minify: true, outdir: 'js', entryNames: '[name]', chunkNames: '[name]-[hash]', legalComments: 'none', logLevel: 'warning' });
await build({ entryPoints: ['src/stone.js'], bundle: true, format: 'iife', minify: true, outfile: 'assets/mermer/stone.js', legalComments: 'none', logLevel: 'warning' });

// new version stamp so browsers do not keep old css/js
const v = Math.floor(Date.now() / 1000);
const html = (await readFile('index.html', 'utf8')).replace(/\?v=\d+"/g, `?v=${v}"`);
await writeFile('index.html', html);

if (process.argv.includes('--dist')) {
  await rm('dist', { recursive: true, force: true });
  await mkdir('dist');
  for (const p of ['index.html', 'css', 'js', 'assets']) await cp(p, join('dist', p), { recursive: true });
  console.log('dist/ ready');
}
