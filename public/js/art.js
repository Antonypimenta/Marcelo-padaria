/* Ilustrações da padaria: os desenhos a nanquim da marca (PNG) viram "selos" redondos,
   no mesmo espírito do logo (círculo + pontilhado vermelho). A cor vem do CSS (máscara),
   o vapor é desenhado em SVG e tudo é animado por CSS. */
(function () {
  const ALIAS = { croissant: 'bread', baguette: 'bread', wheat: 'bread', burger: 'sandwich', hotdog: 'sandwich', 'burger-hotdog': 'sandwich', 'croissant-wheat': 'bread', 'baguette-wheat': 'bread', 'bread-sandwich': 'sandwich' };
  const INK = ['steam-cup', 'cup', 'bread', 'sandwich'];
  const wisps = '<svg class="wisps" viewBox="0 0 100 60" aria-hidden="true">' +
    ['M38 54C30 44 46 38 38 26C32 17 42 10 38 3', 'M52 56C44 44 60 36 52 22C46 12 56 6 52 0', 'M66 54C58 44 74 38 66 26C60 17 70 10 66 3']
      .map((d, i) => `<path pathLength="1" style="--w:${i}" d="${d}"/>`).join('') + '</svg>';
  window.artSvg = (key) => {
    key = ALIAS[key] || key;
    if (!INK.includes(key)) return '';
    return `<span class="seal s-${key}"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.6"/></svg>` +
      `<span class="disc"></span><i class="ink" style="--m:url(/img/art/${key}.png)"></i>${key === 'cup' ? wisps : ''}</span>`;
  };
})();
