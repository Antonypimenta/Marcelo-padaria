// Armazenamento: Supabase (produção) ou arquivos locais (desenvolvimento/demo local).
const fs = require('fs');
const path = require('path');

const URL_ = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const BUCKET = process.env.SUPABASE_BUCKET || 'menu-images';
const useSupabase = !!(URL_ && KEY);
const SEED = path.join(__dirname, '..', 'data', 'menu.seed.json');
const demo = !useSupabase && !!process.env.VERCEL; // Vercel sem Supabase: disco temporário
const LOCAL = process.env.DATA_DIR || (demo ? '/tmp/mqp' : path.join(__dirname, '..', 'storage'));
const seed = () => JSON.parse(fs.readFileSync(SEED, 'utf8'));
// Chaves novas (sb_secret_...) não são JWT: vão só em apikey. Chaves antigas (JWT) também em Authorization.
const H = KEY.startsWith('eyJ') ? { apikey: KEY, Authorization: 'Bearer ' + KEY } : { apikey: KEY };

async function sb(path_, opt = {}) {
  const r = await fetch(URL_ + path_, { ...opt, headers: { ...H, ...(opt.headers || {}) } });
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()).slice(0, 200));
  return r;
}

async function getMenu() {
  if (useSupabase) {
    const rows = await (await sb('/rest/v1/menu?id=eq.1&select=data')).json();
    if (rows[0]) return rows[0].data;
    const s = seed(); await saveMenu(s); return s;
  }
  const f = path.join(LOCAL, 'menu.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : seed();
}

async function saveMenu(m) {
  if (useSupabase) {
    await sb('/rest/v1/menu?on_conflict=id', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: 1, data: m, updated_at: new Date().toISOString() }) });
  } else {
    fs.mkdirSync(LOCAL, { recursive: true });
    const f = path.join(LOCAL, 'menu.json'); fs.writeFileSync(f + '.tmp', JSON.stringify(m, null, 1)); fs.renameSync(f + '.tmp', f);
  }
  return m;
}

async function saveImage(buf, name, type) {
  if (useSupabase) {
    await sb(`/storage/v1/object/${BUCKET}/${name}`, { method: 'POST', headers: { 'Content-Type': type, 'x-upsert': 'true', 'Cache-Control': '31536000' }, body: buf });
    return `${URL_}/storage/v1/object/public/${BUCKET}/${name}`;
  }
  if (demo) throw Object.assign(new Error('demo'), { demo: true });
  const dir = path.join(LOCAL, 'uploads'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), buf); return '/uploads/' + name;
}

module.exports = { getMenu, saveMenu, saveImage, seed, useSupabase, demo, LOCAL };
