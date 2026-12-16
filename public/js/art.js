/* Ilustrações da padaria: desenhos a nanquim (PNG) dentro de "selos" redondos,
   no espírito do logo (disco + pontilhado vermelho). A cor vem do CSS (máscara) e tudo é animado por CSS. */
(function () {
  const LIST = [["steam-cup", "Xícara com vapor (traço fino)"], ["cup", "Xícara de café"], ["bread", "Pães fatiados"], ["sandwich", "Sanduíche"], ["coffee-steam", "Café com vapor"], ["latte", "Café com leite (latte art)"], ["espresso", "Espresso"], ["takeaway", "Copo para viagem"], ["coffee-tray", "Cafés para viagem"], ["iced-coffee", "Café gelado"], ["frappe", "Frappé"], ["milkshake", "Milkshake"], ["irish-coffee", "Café com chantilly"], ["lemonade", "Limonada"], ["carafe", "Jarra de café"], ["french-press", "Prensa francesa"], ["moka", "Cafeteira italiana"], ["teapot", "Bule de chá"], ["jug", "Jarra de leite"], ["grinder", "Moedor de café"], ["coffee-bag", "Saco de café"], ["coffee-jar", "Pote de café"], ["bean", "Grão de café"], ["beans", "Grãos de café"], ["croissant", "Croissant"], ["loaf", "Pão italiano"], ["toast", "Pão de forma"], ["bagel", "Bagel"], ["sandwich-tri", "Sanduíche triangular"], ["panini", "Sanduíche prensado"], ["burger", "Hambúrguer"], ["hotdog", "Cachorro-quente"], ["wrap", "Wrap"], ["fries", "Batata frita"], ["pizza", "Pizza"], ["cake", "Fatia de bolo"], ["cupcake", "Cupcake"], ["muffin", "Muffin"], ["donut", "Rosquinha"], ["sonho", "Sonho"], ["cookie", "Cookie"], ["cookies", "Cookies"], ["brownie", "Brownie"], ["sundae", "Sorvete na taça"], ["ice-cream", "Sorvete de casquinha"]];
  const KNOWN = LIST.map((x) => x[0]);
  const ALIAS = { wheat: 'loaf', baguette: 'loaf', 'burger-hotdog': 'burger', 'croissant-wheat': 'croissant', 'baguette-wheat': 'loaf', 'bread-sandwich': 'sandwich' };
  const STEAM = ['cup', 'latte', 'espresso'];
  const wisps = '<svg class="wisps" viewBox="0 0 100 60" aria-hidden="true">' +
    ['M38 54C30 44 46 38 38 26C32 17 42 10 38 3', 'M52 56C44 44 60 36 52 22C46 12 56 6 52 0', 'M66 54C58 44 74 38 66 26C60 17 70 10 66 3']
      .map((d, i) => `<path pathLength="1" style="--w:${i}" d="${d}"/>`).join('') + '</svg>';
  window.ART_LIST = LIST;
  window.artSvg = (key) => {
    key = ALIAS[key] || key;
    if (!KNOWN.includes(key)) return '';
    return `<span class="seal s-${key}"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.6"/></svg>` +
      `<span class="disc"></span><i class="ink" style="--m:url(/img/art/${key}.png)"></i>${STEAM.includes(key) ? wisps : ''}</span>`;
  };
})();
