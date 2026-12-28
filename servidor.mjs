// Servidor local, so para desenvolvimento: npm run dev
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('./site', import.meta.url));
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
createServer(async (q, r) => {
  try {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const f = normalize(join(raiz, p.endsWith('/') ? p + 'index.html' : p));
    if (!f.startsWith(raiz + sep)) throw 0;
    const b = await readFile(f);
    r.writeHead(200, { 'Content-Type': tipos[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(b);
  } catch { r.writeHead(404).end('Nao encontrado'); }
}).listen(5178, '127.0.0.1', () => console.log('http://localhost:5178'));
