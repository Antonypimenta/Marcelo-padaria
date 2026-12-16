const UI = {
  pt: { menu: 'Menu', addr: 'Endereço', social: 'Nos siga nas redes', whats: 'Falar no WhatsApp', soldout: 'Esgotado', error: 'Não foi possível carregar o cardápio.', cue: 'Ver cardápio', contact: 'Contato', shortcuts: 'Atalhos' },
  en: { menu: 'Menu', addr: 'Address', social: 'Follow us', whats: 'Chat on WhatsApp', soldout: 'Sold out', error: 'Could not load the menu.', cue: 'See the menu', contact: 'Contact', shortcuts: 'Shortcuts' },
  es: { menu: 'Menú', addr: 'Dirección', social: 'Síguenos en redes', whats: 'Hablar por WhatsApp', soldout: 'Agotado', error: 'No se pudo cargar el menú.', cue: 'Ver el menú', contact: 'Contacto', shortcuts: 'Atajos' },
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

const priceHtml = (n) => `<b class="pr"><small>R$</small>${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(n)}</b>`;
function listBody(c) {
  const rows = c.items.map((i) => {
    const off = !i.available, hasPrice = i.price != null && !i.options.length;
    const name = esc(L(i.name)) + (off ? ` (${t().soldout})` : '');
    const d = L(i.desc) ? `<span class="d">${esc(L(i.desc))}</span>` : '';
    const opts = i.options.map((o) => `<span class="opt"><span>${esc(L(o.label))}</span><i class="dots"></i>${o.price != null ? priceHtml(o.price) : ''}</span>`).join('');
    if (!hasPrice && i.price == null && !i.options.length) return `<li class="row bullet rv${off ? ' off' : ''}"><span class="nm">${name}${d}</span></li>`;
    return `<li class="row rv${off ? ' off' : ''}"><span class="nm">${name}${d}${opts}</span>${hasPrice ? `<i class="dots"></i>${priceHtml(i.price)}` : ''}</li>`;
  }).join('');
  return `<div class="list-wrap"><ul class="list">${rows}</ul>${artHtml(c.art)}</div>`;
}

function cardsBody(c) {
  return `<div class="panel-card"><div class="cards" style="--cols:${Math.min(Math.max(c.items.length, 1), 5)}">${c.items.map((i) => {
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
  if (s.logo) { $('#heroLogo').src = s.logo; $('#footLogo').src = s.logo; document.querySelector('.nav-brand img').src = s.logo; }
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
  $('#copy').textContent = `© ${new Date().getFullYear()} ${s.name}`;
  buildEdge(secs, ui);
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
  const y = scrollY + innerHeight * 0.35, secs = [...document.querySelectorAll('.sec')], ct = $('#contato');
  let cur = null, curEl = null;
  secs.forEach((s) => { if (s.offsetTop <= y) { cur = s.dataset.id; curEl = s; } });
  if (ct.offsetTop <= y + innerHeight * 0.1) { cur = 'contato'; curEl = ct; }
  document.querySelectorAll('#navLinks a').forEach((a) => {
    const on = a.dataset.id === cur; a.classList.toggle('on', on);
    if (on) { const box = $('#navLinks'); if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' }); }
  });
  // atalhos da borda: seção ativa, progresso dentro dela e cor conforme o fundo
  const p = curEl ? Math.max(0, Math.min(1, (y - curEl.offsetTop) / Math.max(1, curEl.offsetHeight))) : 0;
  let seen = cur == null;
  document.querySelectorAll('#edgeTicks i').forEach((t) => {
    const on = t.dataset.id === cur; t.classList.toggle('on', on); t.classList.toggle('done', !on && !seen);
    if (on) { t.style.setProperty('--sp', p.toFixed(3)); seen = true; } else if (seen) t.classList.remove('done');
  });
  document.querySelectorAll('#edgePanel a').forEach((a) => a.classList.toggle('on', a.dataset.id === cur));
  const mid = scrollY + innerHeight / 2; let tone = 'light';
  secs.forEach((s) => { if (s.offsetTop <= mid && mid < s.offsetTop + s.offsetHeight) tone = s.classList.contains('dark') ? 'dark' : 'light'; });
  if (ct.offsetTop <= mid) tone = 'dark';
  $('#edge').dataset.tone = tone;
}

/* ---------- Atalhos na borda da tela ---------- */
function buildEdge(secs, ui) {
  const items = secs.map(({ main }) => ({ id: main.id, href: '#sec-' + main.id, label: L(main.short) || L(main.name) })).concat([{ id: 'contato', href: '#contato', label: ui.contact }]);
  $('#edgeTicks').innerHTML = items.map((it) => `<i data-id="${esc(it.id)}"></i>`).join('');
  $('#edgePanel').innerHTML = items.map((it, i) => `<a href="${it.href}" data-id="${esc(it.id)}" style="--i:${i}"><b>${String(i + 1).padStart(2, '0')}</b>${esc(it.label)}</a>`).join('');
  $('#edgeBtn').setAttribute('aria-label', ui.shortcuts);
}
function edge(open) { $('#edge').classList.toggle('open', open); $('#edgeBtn').setAttribute('aria-expanded', open); }
$('#edgeBtn').addEventListener('click', () => edge(!$('#edge').classList.contains('open')));
document.addEventListener('click', (e) => { if (!e.target.closest('#edge') || e.target.closest('#edgePanel a')) edge(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') edge(false); });
if (matchMedia('(hover:hover) and (pointer:fine)').matches) { let ht; $('#edge').addEventListener('mouseenter', () => { clearTimeout(ht); edge(true); }); $('#edge').addEventListener('mouseleave', () => { ht = setTimeout(() => edge(false), 250); }); }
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
