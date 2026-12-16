const { checkPassword, makeToken } = require('../lib/auth');
const store = require('../lib/store');
const tries = new Map(); // limite simples por IP (por instância)

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const now = Date.now(); const a = (tries.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (a.length >= 8) return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });
  if (checkPassword((req.body || {}).password)) return res.status(200).json({ token: makeToken(), demo: store.demo });
  a.push(now); tries.set(ip, a);
  res.status(401).json({ error: 'Senha incorreta.' });
};
