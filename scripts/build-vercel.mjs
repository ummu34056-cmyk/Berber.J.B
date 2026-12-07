// Builds the site for Vercel using the Build Output API (v3):
//   .vercel/output/static            -> the Vite build (dist/)
//   .vercel/output/functions/api.func -> the Express API bundled with esbuild
// Vercel uses .vercel/output as-is when the build command produces it, so the
// API never goes through Vercel's own TypeScript compilation.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const distDir = path.join(root, 'dist');
const outDir = path.join(root, '.vercel', 'output');
const funcDir = path.join(outDir, 'functions', 'api.func');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('dist/ is missing: run "vite build" first.');
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(funcDir, { recursive: true });
fs.cpSync(distDir, path.join(outDir, 'static'), { recursive: true });

await build({
  entryPoints: [path.join(root, 'src/server/vercelEntry.ts')],
  outfile: path.join(funcDir, 'index.mjs'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  // Some CommonJS dependencies (express) call require() at runtime.
  banner: {
    js: "import { createRequire as __createRequire } from 'module'; const require = __createRequire(import.meta.url);",
  },
  logLevel: 'info',
});

fs.writeFileSync(
  path.join(funcDir, '.vc-config.json'),
  JSON.stringify(
    {
      runtime: 'nodejs22.x',
      handler: 'index.mjs',
      launcherType: 'Nodejs',
      shouldAddHelpers: false,
      maxDuration: 60,
    },
    null,
    2,
  ),
);

fs.writeFileSync(
  path.join(outDir, 'config.json'),
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: '^/api(?:/.*)?$', dest: '/api' },
        { handle: 'filesystem' },
        { src: '/(.*)', dest: '/index.html' },
      ],
    },
    null,
    2,
  ),
);

console.log('Vercel build output written to .vercel/output');
