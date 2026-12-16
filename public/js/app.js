const UI = {
  pt: { menu: 'Menu', addr: 'Endereço', social: 'Nos siga nas redes', whats: 'Falar no WhatsApp', soldout: 'Esgotado', error: 'Não foi possível carregar o cardápio.', cue: 'Ver cardápio' },
  en: { menu: 'Menu', addr: 'Address', social: 'Follow us', whats: 'Chat on WhatsApp', soldout: 'Sold out', error: 'Could not load the menu.', cue: 'See the menu' },
  es: { menu: 'Menú', addr: 'Dirección', social: 'Síguenos en redes', whats: 'Hablar por WhatsApp', soldout: 'Agotado', error: 'No se pudo cargar el menú.', cue: 'Ver el menú' },
};
const ART = { 'steam-cup': ['steam-cup'], cup: ['cup'], bread: ['bread'], sandwich: ['sandwich'], 'bread-sandwich': ['bread', 'sandwich'] };
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => 'R$' + new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(n);

let data, lang = localStorage.getItem('lang') || ({ pt: 'pt', en: 'en', es: 'es' }[(navigator.language || 'pt').slice(0, 2)] || 'pt');
const L = (o) => (o && (o[lang] || o.pt)) || '';
const t = () => UI[lang];

/* ---------- Montagem ---------- */
function groupSections(cats) {
  const out = [];
  cats.forEach((c) => { if (!c.box || !out.length) out.push({ main: c, boxes: [] }); else out.at(-1).boxes.push(c); });
  return out;
}

function artHtml(key) {
  const imgs = (ART[key] || []).map((k) => `<img src="/img/art/${k}.png" alt="" loading="lazy"${k === 'steam-cup' ? ' class="steam"' : ''}>`).join('');
  return imgs ? `<div class="art rv">${imgs}</div>` : '';
}

function listBody(c) {
  const bullets = c.items.length && c.items.every((i) => i.price == null && !i.options.length);
  const lis = c.items.map((i) => {
    const off = !i.available;
    const price = i.options.length ? '' : i.price != null ? ` <span class="sep">-</span> <b>${money(i.price)}</b>` : '';
    const opts = i.options.map((o) => `<span class="d">${esc(L(o.label))}${o.price != null ? ' - <b>' + money(o.price) + '</b>' : ''}</span>`).join('');
    const d = L(i.desc) ? `<span class="d">${esc(L(i.desc))}</span>` : '';
    return `<li class="rv${off ? ' off' : ''}">${esc(L(i.name))}${off ? ' (' + t().soldout + ')' : ''}${price}${d}${opts}</li>`;
  }).join('');
  return `<div class="list-wrap"><ul class="list${bullets ? ' bullets' : ''}">${lis}</ul>${artHtml(c.art)}</div>`;
}

function cardsBody(c) {
  return `<div class="panel-card"><div class="cards">${c.items.map((i) => {
    const off = !i.available;
    return `<figure class="fig rv${off ? ' off' : ''}${i.image ? '' : ' noimg'}">
      <div class="ph">${i.image ? `<img src="${esc(i.image)}" alt="${esc(L(i.name))}" loading="lazy">` : ''}
        <span class="tag">${esc(L(i.name))}</span>${i.price != null ? `<span class="price">${off ? t().soldout : money(i.price)}</span>` : off ? `<span class="price">${t().soldout}</span>` : ''}</div>
      ${L(i.desc) ? `<figcaption class="ds">${esc(L(i.desc))}</figcaption>` : ''}</figure>`;
  }).join('')}</div></div>`;
}

const title = (c, extra = '') => c.title === 'none' ? '' :
  `<h2 class="ttl rv ${c.title === 'pill' ? 'pill' : ''}">${esc(L(c.name))}${c.badge != null ? `<span class="badge">${money(c.badge)}</span>` : ''}</h2>`;

function body(c, secTheme, asBox) {
  if (c.layout === 'cards') return cardsBody(c);
  const inner = listBody(c);
  return asBox && c.theme !== secTheme ? `<div class="panel-card">${inner}</div>` : inner;
}

function render() {
  const s = data.settings, ui = t(), secs = groupSections(data.categories);
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  document.title = `${s.name} · ${ui.menu}`;
  $('#title').textContent = ui.menu;
  $('#tagline').textContent = L(s.tagline);
  $('#cue').setAttribute('aria-label', ui.cue);
  if (s.logo) { $('#heroLogo').src = s.logo; $('#endLogo').src = s.logo; }
  if (s.heroBg) $('#heroBg').style.backgroundImage = `url("${s.heroBg}")`;
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));

  $('#navLinks').innerHTML = secs.map(({ main }) => `<a href="#sec-${esc(main.id)}" data-id="${esc(main.id)}">${esc(L(main.short) || L(main.name))}</a>`).join('');
  $('#menu').innerHTML = secs.map(({ main, boxes }) => `
    <section class="sec ${main.theme}" id="sec-${esc(main.id)}" data-id="${esc(main.id)}"><div class="wrap">
      ${title(main)}${body(main, main.theme, false)}
      ${boxes.length ? `<div class="boxes">${boxes.map((b) => `<div class="box ${b.layout === 'cards' ? 'wide' : ''}">${title(b)}${body(b, main.theme, true)}</div>`).join('')}</div>` : ''}
    </div></section>`).join('');

  // rodapé
  if (s.cover) $('#footImg').src = s.cover;
  $('#lblAddr').textContent = ui.addr; $('#lblSocial').textContent = ui.social;
  const pin = '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  const ig = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/></svg>';
  const wa = '<svg viewBox="0 0 24 24"><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 8.5c.3 3 2.7 5.6 6 6.5l1.3-1.5-2.2-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-2.2z"/></svg>';
  const a = $('#addr'); a.innerHTML = pin + `<span>${esc(s.address).replace(/, /g, '<br>')}</span>`; a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.address); a.hidden = !s.address;
  const i = $('#insta'); i.innerHTML = ig + `<span>${esc(s.instagram)}</span>`; i.href = 'https://instagram.com/' + encodeURIComponent(s.instagram); i.hidden = !s.instagram;
  const w = $('#whats'); w.hidden = !s.whatsapp; if (s.whatsapp) { w.innerHTML = wa + `<span>${ui.whats}</span>`; w.href = 'https://wa.me/' + s.whatsapp; }
  $('#hours').textContent = L(s.hours); $('#notice').textContent = L(s.notice);
  observe(); spy();
}

/* ---------- Animações ---------- */
let io;
function observe() {
  io && io.disconnect();
  if (!('IntersectionObserver' in window)) return document.querySelectorAll('.rv').forEach((e) => e.classList.add('in'));
  io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.sec').forEach((sec) => sec.querySelectorAll('.rv').forEach((el, n) => { el.style.setProperty('--d', Math.min(n % 8, 7) * 0.07 + 's'); io.observe(el); }));
}

function spy() {
  const y = scrollY + innerHeight * 0.35; let cur = null;
  document.querySelectorAll('.sec').forEach((s) => { if (s.offsetTop <= y) cur = s.dataset.id; });
  document.querySelectorAll('#navLinks a').forEach((a) => {
    const on = a.dataset.id === cur; a.classList.toggle('on', on);
    if (on) { const box = $('#navLinks'); if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' }); }
  });
}
let tick;
addEventListener('scroll', () => { cancelAnimationFrame(tick); tick = requestAnimationFrame(() => { spy(); if (scrollY < innerHeight) $('#heroBg').style.setProperty('--py', scrollY * 0.18 + 'px'); }); }, { passive: true });

document.addEventListener('click', (e) => {
  const l = e.target.closest('[data-lang]');
  if (l) { lang = l.dataset.lang; localStorage.setItem('lang', lang); render(); const m = $('#menu'); m.classList.remove('lang-fade'); void m.offsetWidth; m.classList.add('lang-fade'); }
  if (e.target.closest('#cue')) { e.preventDefault(); document.querySelector('.sec')?.scrollIntoView(); }
});

/* ---------- Abertura ---------- */
const started = performance.now();
const quick = sessionStorage.getItem('seen');
function openSite() {
  const wait = Math.max(0, (quick ? 700 : 2000) - (performance.now() - started));
  setTimeout(() => {
    sessionStorage.setItem('seen', '1');
    document.body.classList.remove('is-loading'); $('#splash').classList.add('hide');
    setTimeout(() => $('#splash').remove(), 1100);
  }, wait);
}
fetch('/api/menu').then((r) => r.json()).then((d) => { data = d; render(); openSite(); })
  .catch(() => { $('#menu').innerHTML = `<p style="padding:120px 20px;text-align:center">${t().error}</p>`; openSite(); });
