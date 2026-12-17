import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

if (!process.env.BACKEND_URL) throw new Error('Set BACKEND_URL to the deployed Laravel API origin before building.');
const backend = new URL(process.env.BACKEND_URL);
if (backend.protocol !== 'https:' || backend.username || backend.password || backend.pathname !== '/' || backend.search || backend.hash) {
  throw new Error('BACKEND_URL must be the HTTPS origin of the deployed Laravel API.');
}
execFileSync(process.execPath, ['node_modules/react-scripts/bin/react-scripts.js', 'build'], { stdio: 'inherit' });
mkdirSync('.vercel/output/static', { recursive: true });
cpSync('build', '.vercel/output/static', { recursive: true });
writeFileSync('.vercel/output/config.json', JSON.stringify({
  version: 3,
  routes: [
    { src: '/api/(.*)', dest: `${backend.origin}/api/$1` },
    { handle: 'filesystem' },
    { src: '/.*', dest: '/index.html' },
  ],
}, null, 2));
