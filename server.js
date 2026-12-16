// Servidor sem dependências: serve o cardápio, a API e o painel admin.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'padaria123';
const SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update('mqp:' + ADMIN_PASSWORD).digest('hex');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'storage');
const DATA_FILE = path.join(DATA_DIR, 'menu.json');
const SEED_FILE = path.join(__dirname, 'data', 'menu.seed.json');
const PUBLIC = path.join(__dirname, 'public');
const TOKEN_TTL = 1000 * 60 * 60 * 12;

fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.copyFileSync(SEED_FILE, DATA_FILE);
if (!process.env.ADMIN_PASSWORD) console.warn('⚠️  Usando senha padrão "padaria123". Defina ADMIN_PASSWORD antes de publicar!');

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

const sign = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
const makeToken = () => { const exp = Date.now() + TOKEN_TTL; return exp + '.' + sign(String(exp)); };
const safeEq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const validToken = (t) => { if (!t) return false; const [exp, sig] = t.split('.'); return !!sig && Number(exp) > Date.now() && safeEq(sig, sign(exp)); };

// Limite simples de tentativas de login por IP
const attempts = new Map();
function tooMany(ip) {
  const now = Date.now(); const a = (attempts.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  attempts.set(ip, a); return a.length >= 8;
}

const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
const body = (req) => new Promise((ok, fail) => { let b = ''; req.on('data', (c) => { b += c; if (b.length > 2e6) { fail(new Error('big')); req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch (e) { fail(e); } }); });

const str = (v, max = 600) => (typeof v === 'string' ? v.slice(0, max) : '');
const tr = (o) => ({ pt: str(o && o.pt), en: str(o && o.en), es: str(o && o.es) });
const money = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null; };
function clean(m) {
  const s = m.settings || {};
  return {
    settings: { name: str(s.name, 80), tagline: tr(s.tagline), address: str(s.address, 200), instagram: str(s.instagram, 60).replace(/^@/, ''), whatsapp: str(s.whatsapp, 20).replace(/\D/g, ''), hours: tr(s.hours), notice: tr(s.notice) },
    categories: (Array.isArray(m.categories) ? m.categories : []).slice(0, 60).map((c, ci) => ({
      id: str(c.id, 40) || 'c' + ci, icon: str(c.icon, 8), name: tr(c.name), desc: tr(c.desc),
      items: (Array.isArray(c.items) ? c.items : []).slice(0, 200).map((i, ii) => ({
        id: str(i.id, 40) || 'i' + ci + '_' + ii, name: tr(i.name), desc: tr(i.desc), price: money(i.price),
        options: (Array.isArray(i.options) ? i.options : []).slice(0, 12).map((o) => ({ label: tr(o.label), price: money(o.price) })),
        available: i.available !== false, featured: !!i.featured,
      })),
    })),
  };
}

const read = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
function write(m) { const tmp = DATA_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(m, null, 1)); fs.renameSync(tmp, DATA_FILE); }

async function api(req, res, url) {
  if (url === '/api/menu' && req.method === 'GET') return json(res, 200, read());
  if (url === '/api/login' && req.method === 'POST') {
    const ip = req.socket.remoteAddress;
    if (tooMany(ip)) return json(res, 429, { error: 'Muitas tentativas. Aguarde alguns minutos.' });
    const { password } = await body(req);
    if (typeof password === 'string' && safeEq(sign(password), sign(ADMIN_PASSWORD))) return json(res, 200, { token: makeToken() });
    attempts.get(ip).push(Date.now()); return json(res, 401, { error: 'Senha incorreta.' });
  }
  const auth = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!validToken(auth)) return json(res, 401, { error: 'Sessão expirada. Entre novamente.' });
  if (url === '/api/menu' && req.method === 'PUT') { const m = clean(await body(req)); write(m); return json(res, 200, m); }
  if (url === '/api/reset' && req.method === 'POST') { fs.copyFileSync(SEED_FILE, DATA_FILE); return json(res, 200, read()); }
  return json(res, 404, { error: 'Não encontrado' });
}

function serve(req, res, url) {
  if (url === '/admin') url = '/admin.html';
  if (url === '/') url = '/index.html';
  const file = path.normalize(path.join(PUBLIC, url));
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Página não encontrada'); }
    const ext = path.extname(file);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  });
}

http.createServer(async (req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  try { url.startsWith('/api/') ? await api(req, res, url) : serve(req, res, url); }
  catch (e) { json(res, 400, { error: 'Requisição inválida' }); }
}).listen(PORT, () => console.log(`Cardápio: http://localhost:${PORT}   |   Admin: http://localhost:${PORT}/admin`));
