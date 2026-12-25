import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { getRequestListener } from '@hono/node-server';
import { openDb } from './db.js'; import { createMailer } from './mail.js'; import { createApi } from './app.js';
if (fs.existsSync('.env')) process.loadEnvFile('.env');
const env = process.env, production = env.NODE_ENV === 'production', demo = !production && process.argv.includes('--demo'), port = Number(env.PORT || (demo ? 5175 : 5174));
if (production) { const missing = ['DATABASE_URL', 'SITE_URL', 'SMTP_URL', 'MAIL_FROM', 'ADMIN_EMAILS'].filter(k => !env[k]); if (missing.length) { console.error('Cannot start. Missing settings:', missing.join(', ')); process.exit(1); } }
const list = s => (s ?? '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
const db = await openDb(demo ? {} : { url: env.DATABASE_URL, dir: './data/fest' }), mailer = await createMailer(db, demo ? {} : { smtp: env.SMTP_URL, from: env.MAIL_FROM });
const admins = list(env.ADMIN_EMAILS); if (!production) admins.push('admin@fest.test');
const api = createApi({ db, mailer, production, demo, admins, origin: production ? new URL(env.SITE_URL).origin : undefined, suiitDomains: list(env.SUIIT_DOMAINS || 'suiit.ac.in'), trustProxy: env.TRUST_PROXY === '1' });
if (demo) await (await import('./demo.js')).fill(db);
const onApi = getRequestListener(api.app.fetch); let page;
if (production) {
  const root = path.resolve('dist'), types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml' };
  page = (req, res) => { let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; } let file = path.join(root, p); if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { if (path.extname(p)) { res.writeHead(404).end('Not found'); return; } file = path.join(root, 'index.html'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': p.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : path.extname(p) ? 'public, max-age=86400' : 'no-cache' }); fs.createReadStream(file).pipe(res); };
}
const server = http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'same-origin'); res.setHeader('X-Frame-Options', 'SAMEORIGIN'); res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  if (production) { res.setHeader('Strict-Transport-Security', 'max-age=31536000'); res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'"); }
  if (req.url.startsWith('/api/')) onApi(req, res); else page(req, res);
});
if (!production) { const { createServer } = await import('vite'); const vite = await createServer({ server: { middlewareMode: true, hmr: { server } }, appType: 'spa' }); page = vite.middlewares; }
setInterval(() => api.sweep().catch(e => console.error(e.message)), 6e4).unref(); setInterval(() => api.tidy().catch(() => {}), 36e5).unref(); setInterval(() => mailer.flush().catch(e => console.error(e.message)), 3e4).unref();
// Outside production, sign-in codes are shown on screen, so only this computer may connect.
server.listen(port, production ? undefined : 'localhost', () => console.log(`${demo ? 'Demo with sample data' : production ? 'Fest website' : 'Fest website (development)'}: http://localhost:${port}`));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, async () => { server.close(); await db.close().catch(() => {}); process.exit(0); });
