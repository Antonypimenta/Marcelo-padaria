const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LANGS = [['pt', 'Português'], ['en', 'English'], ['es', 'Español']];
let token = sessionStorage.getItem('tk') || '', M, dirty = false, openIds = new Set(), openLook = new Set();

const uid = () => 'x' + Math.random().toString(36).slice(2, 9);
const blankT = () => ({ pt: '', en: '', es: '' });
function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(toast.h); toast.h = setTimeout(() => (t.className = 'toast'), 2600); }
function setDirty(v) { dirty = v; $('#save').disabled = !v; $('#state').textContent = v ? 'Alterações não salvas' : 'Tudo salvo'; }

async function call(path, opt = {}) {
  const r = await fetch(path, { ...opt, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token } });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== '/api/login') { logout(); }
  if (!r.ok) throw new Error(d.error || 'Erro');
  return d;
}
function logout() { token = ''; sessionStorage.removeItem('tk'); $('#app').hidden = true; $('#login').hidden = false; }
async function start() {
  if (!token) return logout();
  try { M = await (await fetch('/api/menu')).json(); } catch { return toast('Falha ao carregar', true); }
  $('#demoBar').hidden = !sessionStorage.getItem('demo'); $('#login').hidden = true; $('#app').hidden = false; setDirty(false); draw(); drawCfg();
}

$('#loginForm').onsubmit = async (e) => {
  e.preventDefault(); $('#loginErr').textContent = '';
  try { const lr = await call('/api/login', { method: 'POST', body: JSON.stringify({ password: $('#pw').value }) }); token = lr.token; sessionStorage.setItem('demo', lr.demo ? '1' : ''); sessionStorage.setItem('tk', token); $('#pw').value = ''; start(); }
  catch (err) { $('#loginErr').textContent = err.message; }
};
$('#logout').onclick = () => { if (!dirty || confirm('Há alterações não salvas. Sair mesmo assim?')) logout(); };
$('#save').onclick = async () => {
  try { M = await call('/api/menu', { method: 'PUT', body: JSON.stringify(M) }); setDirty(false); draw(); toast('Cardápio atualizado'); }
  catch (err) { toast(err.message, true); }
};
addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

function drawCfg() {
  const s = M.settings;
  const f = (k, label, ph = '') => `<label>${label}<input data-s="${k}" value="${esc(s[k])}" placeholder="${ph}"></label>`;
  const tf = (k, label, ta) => `<div class="tri" style="grid-column:1/-1">${LANGS.map(([l, n]) => `<label>${label} · ${n}${ta ? `<textarea data-st="${k}.${l}">${esc(s[k][l])}</textarea>` : `<input data-st="${k}.${l}" value="${esc(s[k][l])}">`}</label>`).join('')}</div>`;
  const pic = (k, label) => `<div class="photo" style="grid-column:1/-1">${s[k] ? `<img src="${esc(s[k])}" alt="" style="${k === 'cover' ? 'width:160px;height:68px' : 'object-fit:contain;background:#fff'}">` : '<span>Sem imagem</span>'}<label class="btn">${label}<input type="file" accept="image/*" data-pic="${k}" hidden></label>${s[k] ? `<button class="btn danger" data-clr="${k}">Remover</button>` : ''}</div>`;
  $('#cfgBody').innerHTML = pic('logo', s.logo ? 'Trocar logo' : 'Enviar logo (PNG com fundo transparente)') + pic('cover', s.cover ? 'Trocar foto de capa' : 'Enviar foto de capa') + f('name', 'Nome') + f('instagram', 'Instagram (sem @)') + f('whatsapp', 'WhatsApp (com DDD, ex: 5524999999999)') + f('address', 'Endereço') +
    tf('tagline', 'Frase de boas-vindas', true) + tf('hours', 'Horário de funcionamento') + tf('notice', 'Aviso no rodapé');
}
$('#cfgBody').addEventListener('input', (e) => {
  const t = e.target; if (t.dataset.s) M.settings[t.dataset.s] = t.value;
  if (t.dataset.st) { const [k, l] = t.dataset.st.split('.'); M.settings[k][l] = t.value; }
  setDirty(true);
});

function item(c, i) {
  const o = openIds.has(i.id);
  return `<div class="item${o ? ' open' : ''}" data-i="${i.id}">
    <div class="line">
      <input class="nm" data-f="name.pt" value="${esc(i.name.pt)}" placeholder="Nome do item">
      <div class="price">R$<input data-f="price" inputmode="decimal" value="${i.price != null ? String(i.price.toFixed(2)).replace('.', ',') : ''}" placeholder="0,00" ${i.options.length ? 'disabled title="Preço definido nas opções"' : ''}></div>
      <label class="sw"><input type="checkbox" data-f="available" ${i.available ? 'checked' : ''}> Disponível</label>
      <button class="mini" data-a="up" title="Subir">↑</button><button class="mini" data-a="down" title="Descer">↓</button>
      <button class="mini" data-a="more">${o ? 'Fechar' : 'Detalhes / Tradução'}</button>
    </div>
    <div class="more">
      <div class="sub">Nome do item</div>
      <div class="tri">${LANGS.map(([l, n]) => `<label>${n}<input data-f="name.${l}" value="${esc(i.name[l])}"></label>`).join('')}</div>
      <div class="sub">Descrição / ingredientes</div>
      <div class="tri">${LANGS.map(([l, n]) => `<label>${n}<textarea data-f="desc.${l}">${esc(i.desc[l])}</textarea></label>`).join('')}</div>
      <div class="photo">${i.image ? `<img src="${esc(i.image)}" alt="">` : '<span>Sem foto</span>'}
        <label class="btn">${i.image ? 'Trocar foto' : 'Enviar foto'}<input type="file" accept="image/*" data-up hidden></label>
        ${i.image ? '<button class="btn danger" data-a="delimg">Remover foto</button>' : ''}</div>
      <label class="sw"><input type="checkbox" data-f="featured" ${i.featured ? 'checked' : ''}> Destacar este item</label>
      <div class="sub">Opções com preços diferentes (ex.: tamanhos). Se usar, o preço único é ignorado.</div>
      ${i.options.map((p, n) => `<div class="opt-row" data-o="${n}">${LANGS.map(([l]) => `<input data-of="label.${l}" value="${esc(p.label[l])}" placeholder="${l.toUpperCase()}">`).join('')}<input data-of="price" inputmode="decimal" value="${p.price != null ? p.price.toFixed(2).replace('.', ',') : ''}" placeholder="0,00"><button class="mini" data-a="delopt">Remover</button></div>`).join('')}
      <div><button class="btn" data-a="addopt">+ Opção</button> <button class="btn danger" data-a="del">Excluir item</button></div>
    </div></div>`;
}

const sel = (k, label, opts, c) => `<label>${label}<select data-cf="${k}">${opts.map(([v, n]) => `<option value="${v}"${(c[k] || '') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
function draw() {
  $('#cats').innerHTML = M.categories.map((c, ci) => `<section class="cat" data-c="${c.id}">
    <div class="cat-h"><input class="nm" data-cf="name.pt" value="${esc(c.name.pt)}" placeholder="Categoria (PT)">
      <input class="nm" data-cf="name.en" value="${esc(c.name.en)}" placeholder="Category (EN)">
      <input class="nm" data-cf="name.es" value="${esc(c.name.es)}" placeholder="Categoría (ES)">
      <button class="mini" data-a="cup" ${ci === 0 ? 'disabled' : ''}>↑</button><button class="mini" data-a="cdown" ${ci === M.categories.length - 1 ? 'disabled' : ''}>↓</button>
      <button class="mini" data-a="cdel">Excluir</button></div>
    <details class="look"${openLook.has(c.id) ? ' open' : ''} data-look="${c.id}"><summary>Aparência e posição desta categoria</summary><div class="grid">
      ${sel('theme', 'Fundo da seção', [['dark', 'Escuro (marrom)'], ['light', 'Claro (cinza)']], c)}
      ${sel('layout', 'Layout', [['list', 'Lista com preços'], ['cards', 'Cards com foto redonda']], c)}
      ${sel('title', 'Título', [['pill', 'Pílula vermelha'], ['plain', 'Texto simples'], ['none', 'Sem título']], c)}
      ${sel('art', 'Ilustração', [['', 'Nenhuma'], ['steam-cup', 'Xícara com vapor'], ['cup', 'Xícara'], ['bread', 'Pães'], ['sandwich', 'Sanduíche'], ['bread-sandwich', 'Pães e sanduíche']], c)}
      <label class="sw"><input type="checkbox" data-cf="box" ${c.box ? 'checked' : ''}> Mostrar dentro da seção anterior (sem item próprio no menu do topo)</label>
      <label>Preço único em selo (ex.: 10,99)<input data-cf="badge" data-num inputmode="decimal" value="${c.badge != null ? String(c.badge.toFixed(2)).replace('.', ',') : ''}"></label>
      <div class="tri" style="grid-column:1/-1">${LANGS.map(([l, n]) => `<label>Nome curto no menu do topo · ${n}<input data-cf="short.${l}" value="${esc((c.short || {})[l] || '')}" placeholder="opcional"></label>`).join('')}</div>
    </div></details>
    ${c.items.length ? c.items.map((i) => item(c, i)).join('') : '<p class="empty-cat">Nenhum item nesta categoria.</p>'}
    <button class="btn add" data-a="additem">+ Adicionar item</button></section>`).join('');
  filter();
}
const getC = (el) => M.categories.find((c) => c.id === el.closest('.cat').dataset.c);
const getI = (el) => { const c = getC(el), i = c.items.find((x) => x.id === el.closest('.item').dataset.i); return [c, i]; };
const parse = (v) => { v = v.replace(/[^\d,.-]/g, '').replace(',', '.'); const n = parseFloat(v); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null; };
const setPath = (o, p, v) => { const k = p.split('.'); k.slice(0, -1).forEach((x) => (o = o[x])); o[k.at(-1)] = v; };
const move = (a, i, d) => { const j = i + d; if (j >= 0 && j < a.length) [a[i], a[j]] = [a[j], a[i]]; };

$('#cats').addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.cf) setPath(getC(t), t.dataset.cf, t.type === 'checkbox' ? t.checked : 'num' in t.dataset ? parse(t.value) : t.value);
  else if (t.dataset.f) { const [, i] = getI(t); t.type === 'checkbox' ? (i[t.dataset.f] = t.checked) : t.dataset.f === 'price' ? (i.price = parse(t.value)) : setPath(i, t.dataset.f, t.value); }
  else if (t.dataset.of) { const [, i] = getI(t); const p = i.options[+t.closest('.opt-row').dataset.o]; t.dataset.of === 'price' ? (p.price = parse(t.value)) : setPath(p, t.dataset.of, t.value); }
  setDirty(true);
});
$('#cats').addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  const cat = b.closest('.cat'); const c = cat && getC(cat);
  if (a === 'cup' || a === 'cdown') move(M.categories, M.categories.indexOf(c), a === 'cup' ? -1 : 1);
  else if (a === 'cdel') { if (!confirm(`Excluir a categoria "${c.name.pt}" e todos os ${c.items.length} itens?`)) return; M.categories.splice(M.categories.indexOf(c), 1); }
  else if (a === 'additem') { const i = { id: uid(), name: blankT(), desc: blankT(), price: null, image: '', options: [], available: true, featured: false }; c.items.push(i); openIds.add(i.id); }
  else { const [, i] = getI(b);
    if (a === 'more') openIds.has(i.id) ? openIds.delete(i.id) : openIds.add(i.id);
    else if (a === 'up' || a === 'down') move(c.items, c.items.indexOf(i), a === 'up' ? -1 : 1);
    else if (a === 'del') { if (!confirm(`Excluir "${i.name.pt || 'item'}"?`)) return; c.items.splice(c.items.indexOf(i), 1); }
    else if (a === 'delimg') i.image = '';
    else if (a === 'addopt') i.options.push({ label: blankT(), price: null });
    else if (a === 'delopt') i.options.splice(+b.closest('.opt-row').dataset.o, 1); }
  setDirty(true); const y = scrollY; draw(); scrollTo(0, y);
});
$('#addCat').onclick = () => { M.categories.push({ id: uid(), name: blankT(), short: blankT(), desc: blankT(), theme: 'light', layout: 'list', title: 'pill', art: '', box: false, badge: null, items: [] }); setDirty(true); draw(); scrollTo(0, document.body.scrollHeight); };
$('#applyPct').onclick = () => {
  const p = parseFloat($('#pct').value); if (!Number.isFinite(p) || !p) return;
  if (!confirm(`Alterar TODOS os preços em ${p}%?`)) return;
  const f = (v) => (v == null ? v : Math.round(v * (1 + p / 100) * 100) / 100);
  M.categories.forEach((c) => c.items.forEach((i) => { i.price = f(i.price); i.options.forEach((o) => (o.price = f(o.price))); }));
  setDirty(true); draw(); toast('Preços ajustados. Clique em Salvar para publicar.');
};
function filter() {
  const q = $('#find').value.trim().toLowerCase();
  document.querySelectorAll('.item').forEach((el) => { const [, i] = getI(el); el.classList.toggle('hide', !!q && !Object.values(i.name).join(' ').toLowerCase().includes(q)); });
}
$('#find').oninput = filter;
start();

// ---- Upload de foto (reduz no navegador antes de enviar) ----
async function shrink(file, max = 900, png = false) {
  const bmp = await createImageBitmap(file); const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok) => (png ? c.toBlob(ok, 'image/png') : c.toBlob(ok, 'image/jpeg', 0.82)));
}
$('#cats').addEventListener('change', async (e) => {
  const t = e.target; if (!('up' in t.dataset) || !t.files[0]) return;
  const [, i] = getI(t); toast('Enviando foto…');
  try {
    const blob = await shrink(t.files[0]);
    const data = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(blob); });
    i.image = (await call('/api/upload', { method: 'POST', body: JSON.stringify({ data, type: 'image/jpeg' }) })).url;
    openIds.add(i.id); setDirty(true); draw(); toast('Foto enviada. Clique em Salvar para publicar.');
  } catch (err) { toast(err.message || 'Falha no envio', true); }
});

// ---- QR Code ----
function drawQR() {
  const url = $('#qrUrl').value.trim() || location.origin + '/';
  const q = qrcode(0, 'M'); q.addData(url); q.make();
  const n = q.getModuleCount(), px = 1024, m = 4, cell = Math.floor(px / (n + m * 2)), size = cell * (n + m * 2);
  const c = $('#qrCanvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.fillStyle = '#3b2416';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + m) * cell, (r + m) * cell, cell, cell);
}
$('#qrUrl').value = location.origin + '/'; $('#qrUrl').addEventListener('input', drawQR); drawQR();
$('#qrDown').onclick = () => { const a = document.createElement('a'); a.download = 'qrcode-cardapio.png'; a.href = $('#qrCanvas').toDataURL('image/png'); a.click(); };
$('#qrPrint').onclick = () => { const w = open('', '_blank'); w.document.write(`<title>QR Code</title><body style="text-align:center;font-family:sans-serif;padding:40px"><h1>Cardápio</h1><p>Aponte a câmera do celular</p><img src="${$('#qrCanvas').toDataURL()}" style="width:420px"><script>onload=()=>print()<\/script>`); w.document.close(); };

$('#cfgBody').addEventListener('change', async (e) => {
  const t = e.target, k = t.dataset.pic; if (!k || !t.files[0]) return; toast('Enviando imagem…');
  try {
    const png = k === 'logo', blob = await shrink(t.files[0], png ? 700 : 1600, png);
    const data = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(blob); });
    M.settings[k] = (await call('/api/upload', { method: 'POST', body: JSON.stringify({ data, type: png ? 'image/png' : 'image/jpeg' }) })).url;
    setDirty(true); drawCfg(); toast('Imagem enviada. Clique em Salvar para publicar.');
  } catch (err) { toast(err.message || 'Falha no envio', true); }
});
$('#cfgBody').addEventListener('click', (e) => { const k = e.target.dataset.clr; if (k) { M.settings[k] = ''; setDirty(true); drawCfg(); } });

$('#cats').addEventListener('toggle', (e) => { const d = e.target; if (d.dataset && d.dataset.look) d.open ? openLook.add(d.dataset.look) : openLook.delete(d.dataset.look); }, true);
