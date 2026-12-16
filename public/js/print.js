const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 });
const L = (o) => (o && (o.pt || '')) || '';
const ORN = '<svg class="orn" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><ellipse cx="12" cy="5.4" rx="3" ry="4.4"/><ellipse cx="12" cy="18.6" rx="3" ry="4.4"/><ellipse cx="5.4" cy="12" rx="4.4" ry="3"/><ellipse cx="18.6" cy="12" rx="4.4" ry="3"/></g></svg>';
const price = (n) => `<span class="p"><small>R$</small>${nf.format(n)}</span>`;

function rows(c) {
  return c.items.filter((i) => i.available !== false).map((i) => {
    const hasP = i.price != null && !i.options.length;
    const dot = !hasP && !i.options.length ? ' dot' : '';
    const opts = i.options.map((o) => `<div class="row sub"><span class="n">${esc(L(o.label))}</span>${o.price != null ? price(o.price) : ''}</div>`).join('');
    return `<li><div class="row${dot}"><span class="n">${esc(L(i.name))}${L(i.desc) ? `<span class="d">${esc(L(i.desc))}</span>` : ''}</span>${hasP ? price(i.price) : ''}</div>${opts}</li>`;
  }).join('');
}
function listBlock(c) {
  const brand = c.logo ? `<div class="brandrow"><img src="${esc(c.logo)}" alt="${esc(c.logoAlt || '')}">${c.badge != null ? `<span class="pill">R$ ${nf.format(c.badge)}</span>` : ''}</div>` : '';
  const badge = !c.logo && c.badge != null ? `<div class="pricebox"><span>Preço único, todos os sabores</span><b>R$ ${nf.format(c.badge)}</b></div>` : '';
  return `<section class="blk"><span class="bar">${esc(L(c.name))}</span>${brand}<ul class="list">${rows(c)}</ul>${badge}</section>`;
}
function cardsBlock(c, cls = '') {
  const items = c.items.filter((i) => i.available !== false);
  const n = items.length, cc = n >= 5 ? 3 : n === 4 ? 2 : n;
  return `<section class="blk"><span class="bar${cls}">${esc(L(c.name))}</span><div class="cards${n >= 5 && n % 3 === 2 ? ' ctr2' : ''}" style="--c:${cc}">${items.map((i) => `
    <figure class="card"><div class="ph">${i.image ? `<img src="${esc(i.image)}" alt="">` : ''}${i.price != null ? `<em>R$ ${nf.format(i.price)}</em>` : ''}</div>
    <figcaption><div class="nm">${esc(L(i.name))}</div>${L(i.desc) ? `<div class="ds">${esc(L(i.desc))}</div>` : ''}</figcaption></figure>`).join('')}</div></section>`;
}

/* agrupa em segmentos: listas (2 colunas), cartões (largura toda) e pares de caixas com foto */
function segments(cats) {
  const out = []; let i = 0;
  while (i < cats.length) {
    const c = cats[i];
    if (c.layout === 'cards') {
      const pair = [c]; let j = i + 1;
      while (j < cats.length && cats[j].layout === 'cards' && cats[j].box) { pair.push(cats[j]); j++; }
      const boxes = pair.filter((p) => p.box);
      const main = pair.filter((p) => !p.box);
      main.forEach((m) => out.push(`<div class="seg">${cardsBlock(m)}</div>`));
      if (boxes.length) out.push(`<div class="seg pair">${boxes.map((b) => cardsBlock(b, '')).join('')}</div>`);
      i = j;
    } else {
      const g = []; let j = i;
      while (j < cats.length && cats[j].layout !== 'cards') { g.push(cats[j]); j++; }
      out.push(`<div class="seg cols">${g.map(listBlock).join('')}</div>`); i = j;
    }
  }
  return out;
}

const pageEl = (inner, cls = '') => { const d = document.createElement('section'); d.className = 'page ' + cls; d.innerHTML = inner; return d; };
const paperPage = (s) => pageEl(`<div class="paper"><div class="ptop"><i></i>${ORN}<span>${esc(s.name)}</span>${ORN}<i></i></div><div class="body"></div><div class="pfoot"><span>@${esc(s.instagram)}</span><i></i><span>${esc(L(s.notice))}</span></div></div>`);

async function main() {
  const d = await (await fetch('/api/menu')).json(); const s = d.settings;
  const root = $('#pages');
  // capa
  root.append(pageEl(`<div class="cover"><img class="logo" src="/img/logo-light.png" alt="${esc(s.name)}">
    <div class="big">CARDÁPIO</div>${ORN}<div class="tag">${esc(L(s.tagline))}</div>
    <div class="foot"><span><b>@${esc(s.instagram)}</b></span><span>${esc(s.address)}</span></div></div>`));
  // páginas internas
  await document.fonts.ready;
  await Promise.all([...document.images].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })));
  const segs = segments(d.categories);
  let page = paperPage(s); root.append(page);
  const limitOf = (p) => { const pr = $('.paper', p).getBoundingClientRect(), f = $('.pfoot', p).getBoundingClientRect(); return pr.bottom - parseFloat(getComputedStyle($('.paper', p)).paddingBottom) - f.height - 12; };
  const spare = (p) => { const b = $('.body', p), foot = $('.pfoot', p); return foot.getBoundingClientRect().top - (b.lastElementChild ? b.lastElementChild.getBoundingClientRect().bottom : b.getBoundingClientRect().top) - 16; };
  const preload = (html) => new Promise((res) => { const t = document.createElement('div'); t.innerHTML = html; const imgs = [...t.querySelectorAll('img')]; Promise.all(imgs.map((im) => new Promise((r) => { im.onload = im.onerror = r; }))).then(res); if (!imgs.length) res(); });
  for (const html of segs) {
    await preload(html);
    let el = document.createElement('div'); el.innerHTML = html; el = el.firstElementChild;
    $('.body', page).append(el);
    await new Promise((r) => requestAnimationFrame(r));
    const limit = limitOf(page), bot = el.getBoundingClientRect().bottom;
    if (bot > limit && $('.body', page).children.length > 1) { el.remove(); page = paperPage(s); root.append(page); $('.body', page).append(el); }
  }
  // faixa decorativa onde sobrou espaço (exceto a última, que leva o fecho)
  const pagesIn = [...document.querySelectorAll('.page .paper')].map((p) => p.parentElement);
  const art = [['coffee-steam', 'croissant', 'loaf'], ['panini', 'latte', 'toast'], ['burger', 'hotdog', 'fries']];
  for (const [k, pg] of pagesIn.entries()) {
    if (pg === page) continue;
    const b = $('.body', pg), free = limitOf(pg) - b.lastElementChild.getBoundingClientRect().bottom;
    if (free > 110) b.insertAdjacentHTML('beforeend', `<div class="deco"><i></i>${art[k % 3].map((a) => `<b style="--m:url(/img/art/${a}.png)"></b>`).join('<i></i>')}<i></i></div>`);
  }
  // fecho na última página interna
  const last = $('.body', page);
  last.insertAdjacentHTML('beforeend', `<div class="closing"><div class="q">Muito mais que pão.</div>${ORN}<small>${esc(L(s.tagline))}</small></div>`);
  await new Promise((r) => requestAnimationFrame(r));
  const cl = $('.closing', page); if (cl.getBoundingClientRect().bottom > limitOf(page) + 12) cl.remove();
  // contracapa
  const url = new URLSearchParams(location.search).get('qr');
  const back = pageEl(`<div class="cover back"><img class="logo" src="/img/logo-light.png" alt="">
    <div class="addr">${esc(s.address)}<b>@${esc(s.instagram)}</b></div>${url ? '<div class="qr"><canvas id="qr"></canvas></div>' : ''}</div>`);
  root.append(back);
  if (url) { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), cell = 20, m = 0, c = $('#qr'); c.width = c.height = n * cell; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#311e20'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(k * cell, r * cell, cell, cell); }
  document.body.dataset.ready = '1';
}
main();
