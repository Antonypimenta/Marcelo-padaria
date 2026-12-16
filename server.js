// Servidor local de desenvolvimento/demo: mesmas funções de /api usadas na Vercel.
const http = require('http'), fs = require('fs'), path = require('path');
const store = require('./lib/store'), { usingDefaultPassword } = require('./lib/auth');
const PUBLIC = path.join(__dirname, 'public');
const routes = { '/api/menu': require('./api/menu'), '/api/login': require('./api/login'), '/api/upload': require('./api/upload') };
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
if (usingDefaultPassword()) console.warn('⚠️  Usando senha padrão "padaria123". Defina ADMIN_PASSWORD.');
console.log(store.useSupabase ? 'Armazenamento: Supabase' : 'Armazenamento: arquivos locais (storage/)');

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (o) => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); };
  res.send = (s) => res.end(s);
  if (routes[p]) {
    let b = ''; req.on('data', (c) => (b += c));
    return req.on('end', () => { try { req.body = b ? JSON.parse(b) : {}; } catch { req.body = {}; } req.query = Object.fromEntries(u.searchParams); routes[p](req, res); });
  }
  const root = p.startsWith('/uploads/') ? path.join(store.LOCAL) : PUBLIC;
  if (p === '/admin') p = '/admin.html'; if (p === '/') p = '/index.html';
  const f = path.normalize(path.join(root, p));
  if (!f.startsWith(root + path.sep)) { res.statusCode = 403; return res.end(); }
  fs.readFile(f, (e, d) => { if (e) { res.statusCode = 404; return res.end('Não encontrado'); } res.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream'); res.end(d); });
}).listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
