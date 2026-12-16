const store = require('../lib/store');
const clean = require('../lib/clean');
const { isAuthed } = require('../lib/auth');

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'public, s-maxage=5, stale-while-revalidate=30');
      return res.status(200).send(JSON.stringify(await store.getMenu()));
    }
    res.setHeader('Cache-Control', 'no-store');
    if (!isAuthed(req)) return res.status(401).json({ error: 'Sessão expirada. Entre novamente.' });
    if (req.method === 'PUT') return res.status(200).json(await store.saveMenu(clean(req.body || {})));
    if (req.method === 'POST' && req.query && req.query.reset) return res.status(200).json(await store.saveMenu(store.seed()));
    res.status(405).json({ error: 'Método não permitido' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Erro ao acessar os dados.' }); }
};
