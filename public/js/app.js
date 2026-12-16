const UI = {
  pt: { menu: 'Cardápio', search: 'Buscar no cardápio', soldout: 'Esgotado', featured: 'Destaque', empty: 'Nada encontrado por aqui.', map: 'Como chegar', whats: 'WhatsApp', all: 'Todos', error: 'Não foi possível carregar o cardápio.' },
  en: { menu: 'Menu', search: 'Search the menu', soldout: 'Sold out', featured: 'Featured', empty: 'Nothing found.', map: 'Get directions', whats: 'WhatsApp', all: 'All', error: 'Could not load the menu.' },
  es: { menu: 'Carta', search: 'Buscar en la carta', soldout: 'Agotado', featured: 'Destacado', empty: 'No se encontró nada.', map: 'Cómo llegar', whats: 'WhatsApp', all: 'Todos', error: 'No se pudo cargar el menú.' },
};
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (n) => '<small>R$</small>' + new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(n);

let data, lang = localStorage.getItem('lang') || ({ pt: 'pt', en: 'en', es: 'es' }[(navigator.language || 'pt').slice(0, 2)] || 'pt');
const L = (o) => (o && (o[lang] || o.pt)) || '';           // se faltar tradução, cai no português
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function render() {
  const t = UI[lang], q = norm($('#q').value.trim()), s = data.settings;
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  document.title = s.name + ' · ' + t.menu;
  $('#title').textContent = t.menu;
  $('#shopName').textContent = s.name; $('#footName').textContent = s.name;
  const lg = $('#logo'); lg.hidden = !s.logo; if (s.logo) { lg.src = s.logo; lg.alt = s.name; } $('#shopName').hidden = !!s.logo;
  const cv = $('#cover'); cv.hidden = !s.cover; if (s.cover) cv.src = s.cover;
  $('#tagline').textContent = L(s.tagline); $('#notice').textContent = L(s.notice);
  $('#q').placeholder = t.search;
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));

  const cats = data.categories.map((c) => ({ ...c, items: c.items.filter((i) => !q || norm(L(i.name) + ' ' + L(i.desc)).includes(q)) })).filter((c) => c.items.length);
  $('#chips').innerHTML = cats.map((c) => `<button data-go="${esc(c.id)}">${esc(L(c.name))}</button>`).join('');
  $('#menu').innerHTML = cats.length ? cats.map((c, n) => `
    <section class="cat" id="cat-${esc(c.id)}" data-id="${esc(c.id)}">
      <div class="cat-h"><span class="cat-n">${String(n + 1).padStart(2, '0')}</span><h2>${esc(L(c.name))}</h2></div>
      ${L(c.desc) ? `<p class="cat-d">${esc(L(c.desc))}</p>` : ''}
      <div class="items">${c.items.map((i, n) => item(i, n, t)).join('')}</div>
    </section>`).join('') : `<p class="empty">${t.empty}</p>`;

  const maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.address);
  const arrow = '<svg viewBox="0 0 12 12"><path d="M2 10 10 2M4 2h6v6"/></svg>';
  $('#contacts').innerHTML = [
    s.instagram && `<a href="https://instagram.com/${esc(s.instagram)}" target="_blank" rel="noopener">Instagram @${esc(s.instagram)} ${arrow}</a>`,
    s.whatsapp && `<a href="https://wa.me/${esc(s.whatsapp)}" target="_blank" rel="noopener">${t.whats} ${arrow}</a>`,
    s.address && `<a href="${maps}" target="_blank" rel="noopener">${esc(s.address)} ${arrow}</a>`,
    L(s.hours) && `<span>${esc(L(s.hours))}</span>`,
  ].filter(Boolean).join('');
  spy();
}

function item(i, n, t) {
  const off = !i.available;
  const price = i.price != null && !i.options.length ? `<span class="pr">${brl(i.price)}</span>` : '';
  const img = i.image ? `<img class="thumb" src="${esc(i.image)}" alt="${esc(L(i.name))}" loading="lazy">` : '';
  return `<article class="item${off ? ' off' : ''}${i.image ? ' has-img' : ''}" style="animation-delay:${Math.min(n, 8) * 40}ms">
    ${img}<div class="body"><div class="row"><span class="nm">${esc(L(i.name))}${off ? `<span class="tag">${t.soldout}</span>` : i.featured ? `<span class="tag">${t.featured}</span>` : ''}</span>${price}</div>
    ${L(i.desc) ? `<p class="ds">${esc(L(i.desc))}</p>` : ''}
    ${i.options.length ? `<div class="opts">${i.options.map((o) => `<div class="opt"><span>${esc(L(o.label))}</span><span class="pr">${o.price != null ? brl(o.price) : ''}</span></div>`).join('')}</div>` : ''}
  </div></article>`;
}

function spy() {
  const secs = [...document.querySelectorAll('.cat')];
  const y = window.scrollY + 140; let cur = secs[0];
  secs.forEach((s) => { if (s.offsetTop <= y) cur = s; });
  document.querySelectorAll('#chips button').forEach((c) => {
    const on = cur && c.dataset.go === cur.dataset.id; c.classList.toggle('on', on);
    const box = $('#chips');
    if (on && box.scrollWidth > box.clientWidth) box.scrollTo({ left: c.offsetLeft - box.clientWidth / 2 + c.clientWidth / 2, behavior: 'smooth' });
  });
}

document.addEventListener('click', (e) => {
  const l = e.target.closest('[data-lang]'); if (l) { lang = l.dataset.lang; localStorage.setItem('lang', lang); render(); }
  const g = e.target.closest('[data-go]'); if (g) document.getElementById('cat-' + g.dataset.go)?.scrollIntoView();
});
$('#q').addEventListener('input', render);
let tick; addEventListener('scroll', () => { cancelAnimationFrame(tick); tick = requestAnimationFrame(spy); }, { passive: true });

fetch('/api/menu').then((r) => r.json()).then((d) => { data = d; render(); })
  .catch(() => { $('#menu').innerHTML = `<p class="empty">${UI[lang].error}</p>`; });
