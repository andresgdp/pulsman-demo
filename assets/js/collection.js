import { PRODUCTS } from './data.js';
import { pctOff, img } from './store.js';
import { mountChrome, cardHTML, initReveal, esc } from './ui.js';

const params = new URLSearchParams(location.search);
const handle = params.get('c') || 'todo';

const META = {
  todo: { title: 'Toda la joyería', lead: 'Cadenas y pulseras en oro laminado 18K, con garantía certificada y envío gratis.', filter: () => true },
  cadenas: { title: 'Cadenas', lead: 'De la militar de 3 mm a la GG de 10 mm. Oro laminado 18K con broche que cierra firme.', filter: (p) => p.kind === 'cadena' && !p.collections.includes('pulsman-girls') },
  pulseras: { title: 'Pulseras', lead: 'Cubanas, tennis e ice para la muñeca. Varias con extensor para ajustar la medida.', filter: (p) => p.kind === 'pulsera' && !p.collections.includes('pulsman-girls') },
  'ice-deluxe': { title: 'Ice Deluxe', lead: 'Circones encastrados uno a uno sobre oro laminado 18K. Brillo que se nota desde lejos.', filter: (p) => p.collections.includes('ice-deluxe') },
  ofertas: { title: 'Ofertas de Prima', lead: 'Hasta 43% OFF en cadenas y pulseras. Precios de temporada mientras haya existencias.', filter: (p) => p.collections.includes('ofertas') },
  'exclusividades-pulsman': { title: 'Exclusividades', lead: 'Diseños que solo encuentras en Pulsman.', filter: (p) => p.collections.includes('exclusividades-pulsman') },
  'pulsman-girls': { title: 'Pulsman Girls', lead: 'Elige tu cadena y el dije va de regalo. Fina, para todos los días.', filter: (p) => p.collections.includes('pulsman-girls'), dia: true, image: 'https://pulsman.co/cdn/shop/files/pulsman-girls-banner.jpg', imageMobile: PRODUCTS.find((p) => p.handle === 'pulsera-gigi-msk-18cm')?.images[0]?.src },
};
const meta = META[handle] || META.todo;
const dia = !!meta.dia;
if (dia) {
  document.body.dataset.vitrina = 'dia';
  document.documentElement.dataset.vitrina = 'dia';
  document.querySelector('meta[name="theme-color"]').content = '#f4ede3';
}
document.title = `${meta.title} · Pulsman`;

// Pulsman Girls muestra cada cadena (variante) como pieza propia, como en la tienda actual
let items = [];
PRODUCTS.filter(meta.filter).forEach((p) => {
  if (dia && p.variants.length > 1) p.variants.forEach((v) => items.push({ p, v }));
  else items.push({ p, v: null });
});

const mmOf = (p) => { const s = p.specs.find((x) => x.endsWith('MM')); return s ? parseFloat(s) : null; };
const colorOf = (p) => (p.specs.includes('ORO ROSA') ? 'rosa' : p.specs.includes('ORO AMARILLO') ? 'amarillo' : null);
const kinds = new Set(items.map((i) => i.p.kind));
const gauges = [...new Set(items.map((i) => mmOf(i.p)).filter(Boolean))].sort((a, b) => a - b);
const colors = [...new Set(items.map((i) => colorOf(i.p)).filter(Boolean))];

const state = {
  kind: params.get('tipo') || 'all',
  mm: params.get('mm') || 'all',
  color: params.get('color') || 'all',
  stock: params.get('stock') === '1',
  sort: params.get('orden') || 'destacados',
};

const main = document.querySelector('[data-collection]');
const hero = meta.image
  ? `<section class="col-hero col-hero--img velvet" data-vitrina="dia">
      <picture>
        ${meta.imageMobile ? `<source media="(max-width: 760px)" srcset="${img(meta.imageMobile, 800)}">` : ''}
        <img src="${img(meta.image, 1600)}" srcset="${img(meta.image, 900)} 900w, ${img(meta.image, 1600)} 1600w" sizes="100vw" alt="" fetchpriority="high">
      </picture>
      <div class="wrap col-hero__grid">
        <div class="col-hero__t"><h1 class="display d-xl" style="--chars:${Math.max(...meta.title.split(/\s+/).map((w) => w.length))}"><span class="line reveal-line" style="display:block;overflow:hidden"><span style="display:inline-block">${esc(meta.title)}</span></span></h1></div>
        <p class="lead fade-up"><span class="num" style="color:var(--ink)"><span data-n>${items.length}</span> piezas.</span> ${esc(meta.lead)}</p>
      </div>
    </section>`
  : `<section class="col-hero velvet">
      <div class="wrap col-hero__grid">
        <div class="col-hero__t"><h1 class="display d-xl" style="--chars:${Math.max(...meta.title.split(/\s+/).map((w) => w.length))}"><span class="line reveal-line" style="display:block;overflow:hidden"><span style="display:inline-block">${esc(meta.title)}</span></span></h1></div>
        <p class="lead fade-up"><span class="num" style="color:var(--ink)"><span data-n>${items.length}</span> piezas.</span> ${esc(meta.lead)}</p>
      </div>
    </section>`;

const chip = (group, value, label, pressed, extra = '') => `<button class="chip" type="button" data-f="${group}" data-v="${value}" aria-pressed="${pressed}">${extra}${label}</button>`;
main.innerHTML = `${hero}
  <div class="toolbar" role="region" aria-label="Filtros">
    <div class="wrap toolbar__in">
      <div class="toolbar__chips" role="group" aria-label="Filtrar">
        ${kinds.size > 1 ? chip('kind', 'all', 'Todo', state.kind === 'all') + chip('kind', 'cadena', 'Cadenas', state.kind === 'cadena') + chip('kind', 'pulsera', 'Pulseras', state.kind === 'pulsera') : ''}
        ${gauges.length > 1 ? gauges.map((g) => chip('mm', String(g), `${g} mm`, state.mm === String(g), `<span class="dot" style="--s:${3 + g * 0.9}px"></span>`)).join('') : ''}
        ${colors.length > 1 ? colors.map((c) => chip('color', c, c === 'rosa' ? 'Oro rosa' : 'Oro amarillo', state.color === c)).join('') : ''}
        ${chip('stock', '1', 'Solo disponibles', state.stock)}
      </div>
      <div class="select"><label class="sr-only" for="orden">Ordenar</label>
        <select id="orden">
          <option value="destacados">Destacados</option>
          <option value="descuento">Mayor descuento</option>
          <option value="precio-asc">Precio: menor a mayor</option>
          <option value="precio-desc">Precio: mayor a menor</option>
          <option value="nuevo">Lo más nuevo</option>
        </select>
      </div>
    </div>
  </div>
  <div class="wrap"><div class="grid" data-grid aria-live="polite"></div></div>`;

const sel = main.querySelector('#orden');
sel.value = state.sort;

function render() {
  let list = items.filter(({ p }) =>
    (state.kind === 'all' || p.kind === state.kind) &&
    (state.mm === 'all' || String(mmOf(p)) === state.mm) &&
    (state.color === 'all' || colorOf(p) === state.color) &&
    (!state.stock || p.available));
  const price = (i) => (i.v || i.p.variants[0]).price;
  const off = (i) => { const v = i.v || i.p.variants[0]; return pctOff(v.price, v.compare); };
  const sorters = {
    destacados: (a, b) => Number(b.p.available) - Number(a.p.available),
    descuento: (a, b) => off(b) - off(a),
    'precio-asc': (a, b) => price(a) - price(b),
    'precio-desc': (a, b) => price(b) - price(a),
    nuevo: (a, b) => b.p.created.localeCompare(a.p.created),
  };
  list = [...list].sort(sorters[state.sort] || sorters.destacados);
  const grid = main.querySelector('[data-grid]');
  const gift = `<span class="badge-gift">Dije gratis</span>`;
  grid.innerHTML = list.length
    ? list.map((it, i) => cardHTML(it.p, { i, variant: it.v, badge: dia && it.p.handle === 'cadena-dije-gratis-girls' ? gift : '', sizes: '(max-width:760px) 50vw, (max-width:1100px) 33vw, 25vw' })).join('')
    : `<p class="grid__empty">No hay piezas con esos filtros. <button class="btn btn--ghost" type="button" data-reset><span class="u">Quitar filtros</span></button></p>`;
  const n = main.querySelector('[data-n]'); if (n) n.textContent = list.length;
  // URL compartible
  const q = new URLSearchParams({ c: handle });
  if (state.kind !== 'all') q.set('tipo', state.kind);
  if (state.mm !== 'all') q.set('mm', state.mm);
  if (state.color !== 'all') q.set('color', state.color);
  if (state.stock) q.set('stock', '1');
  if (state.sort !== 'destacados') q.set('orden', state.sort);
  history.replaceState(null, '', `?${q}`);
}

main.addEventListener('click', (e) => {
  if (e.target.closest('[data-reset]')) { Object.assign(state, { kind: 'all', mm: 'all', color: 'all', stock: false }); main.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false')); render(); return; }
  const b = e.target.closest('[data-f]'); if (!b) return;
  const f = b.dataset.f, v = b.dataset.v;
  if (f === 'stock') { state.stock = !state.stock; b.setAttribute('aria-pressed', String(state.stock)); }
  else {
    const now = b.getAttribute('aria-pressed') === 'true';
    state[f] = now || v === 'all' ? 'all' : v;
    main.querySelectorAll(`[data-f="${f}"]`).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.v === state[f] || (state[f] === 'all' && c.dataset.v === 'all'))));
  }
  render();
});
sel.addEventListener('change', () => { state.sort = sel.value; render(); });

mountChrome({ current: handle, vitrina: dia ? 'dia' : 'noche' });
render();
initReveal();
