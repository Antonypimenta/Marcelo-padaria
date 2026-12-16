const crypto = require('crypto');
const TTL = 1000 * 60 * 60 * 12;
const password = () => process.env.ADMIN_PASSWORD || 'padaria123';
const secret = () => process.env.SESSION_SECRET || crypto.createHash('sha256').update('mqp:' + password()).digest('hex');
const sign = (s) => crypto.createHmac('sha256', secret()).update(s).digest('base64url');
const safeEq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };

exports.checkPassword = (p) => typeof p === 'string' && safeEq(sign(p), sign(password()));
exports.makeToken = () => { const exp = Date.now() + TTL; return exp + '.' + sign(String(exp)); };
exports.isAuthed = (req) => {
  const t = (req.headers.authorization || '').replace(/^Bearer /, '');
  const [exp, sig] = t.split('.');
  return !!sig && Number(exp) > Date.now() && safeEq(sig, sign(exp));
};
exports.usingDefaultPassword = () => !process.env.ADMIN_PASSWORD;
