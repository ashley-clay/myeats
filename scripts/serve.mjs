// A tiny local web server for dist/. Open the address it prints.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(import.meta.dirname, '../dist'), port = +process.env.PORT || +process.argv[2] || 4173;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.gif': 'image/gif' };
http.createServer((q, r) => {
  let f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(dir)) return r.writeHead(403).end();
  if (f.endsWith(path.sep) || f === dir) f = path.join(f, 'index.html');
  fs.readFile(f, (e, b) => e ? r.writeHead(404).end('Not found') : r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(b));
}).listen(port, () => console.log(`myEats is running at http://localhost:${port}`));
