const crypto = require('crypto');
const store = require('../lib/store');
const { isAuthed } = require('../lib/auth');
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  if (!isAuthed(req)) return res.status(401).json({ error: 'Sessão expirada. Entre novamente.' });
  try {
    const { data, type } = req.body || {};
    if (!EXT[type] || typeof data !== 'string') return res.status(400).json({ error: 'Envie uma imagem JPG, PNG ou WebP.' });
    const buf = Buffer.from(data, 'base64');
    if (!buf.length || buf.length > 3.2 * 1024 * 1024) return res.status(413).json({ error: 'Imagem muito grande.' });
    const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${EXT[type]}`;
    res.status(200).json({ url: await store.saveImage(buf, name, type) });
  } catch (e) {
    if (e.demo) return res.status(503).json({ error: 'Modo demonstração: o envio de fotos exige o Supabase configurado.' });
    console.error(e); res.status(500).json({ error: 'Falha ao enviar a imagem.' }); }
};
