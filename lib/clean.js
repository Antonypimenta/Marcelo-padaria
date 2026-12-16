// Valida e normaliza o cardápio vindo do painel.
const str = (v, max = 600) => (typeof v === 'string' ? v.slice(0, max) : '');
const tr = (o) => ({ pt: str(o && o.pt), en: str(o && o.en), es: str(o && o.es) });
const money = (v) => { const n = Number(v); return v != null && v !== '' && Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null; };
const pick = (v, ok, d) => (ok.includes(v) ? v : d);
const img = (v) => { const s = str(v, 500); return /^(https:\/\/|\/uploads\/|\/img\/)/.test(s) ? s : ''; };

module.exports = function clean(m) {
  const s = (m && m.settings) || {};
  return {
    settings: { name: str(s.name, 80), logo: img(s.logo), cover: img(s.cover), heroBg: img(s.heroBg), tagline: tr(s.tagline), address: str(s.address, 200), instagram: str(s.instagram, 60).replace(/^@/, ''), whatsapp: str(s.whatsapp, 20).replace(/\D/g, ''), hours: tr(s.hours), notice: tr(s.notice) },
    categories: (Array.isArray(m.categories) ? m.categories : []).slice(0, 60).map((c, ci) => ({
      id: str(c.id, 40) || 'c' + ci, name: tr(c.name), short: tr(c.short), desc: tr(c.desc),
      theme: pick(c.theme, ['dark', 'light'], 'light'), layout: pick(c.layout, ['list', 'cards'], 'list'), title: pick(c.title, ['pill', 'plain', 'none'], 'pill'),
      art: pick(c.art, ['', 'steam-cup', 'cup', 'bread', 'sandwich', 'bread-sandwich', 'croissant', 'burger', 'hotdog', 'wheat', 'baguette', 'burger-hotdog', 'croissant-wheat', 'baguette-wheat'], ''), box: !!c.box, badge: money(c.badge), logo: img(c.logo), logoAlt: str(c.logoAlt, 60),
      items: (Array.isArray(c.items) ? c.items : []).slice(0, 200).map((i, ii) => ({
        id: str(i.id, 40) || 'i' + ci + '_' + ii, name: tr(i.name), desc: tr(i.desc), price: money(i.price), image: img(i.image),
        options: (Array.isArray(i.options) ? i.options : []).slice(0, 12).map((o) => ({ label: tr(o.label), price: money(o.price) })),
        available: i.available !== false, featured: !!i.featured,
      })),
    })),
  };
};
