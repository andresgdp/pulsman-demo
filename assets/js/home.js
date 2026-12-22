import { PRODUCTS } from './data.js';
import { money, img, srcset, byHandle, pctOff } from './store.js';
import { mountChrome, cardHTML, initReveal, initTrack, countUp, lightSwitch, reduced, finePointer, esc } from './ui.js';
import { ChainStage } from './chain.js';

mountChrome({ overHero: true });

/* ---------- Hero ---------- */
const hero = document.querySelector('.hero');
const stage = new ChainStage(document.getElementById('chain'), hero, { mode: 'noche', reduced });

// Vitrina de día: paralaje y reflejo que siguen al cursor (solo puntero fino)
const vdia = hero.querySelector('[data-vdia]');
if (vdia && finePointer && !reduced) {
  hero.addEventListener('pointermove', (e) => {
    if (hero.dataset.vitrina !== 'dia') return;
    const r = vdia.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    vdia.style.setProperty('--lx', `${clamp01(x) * 100}%`);
    vdia.style.setProperty('--ly', `${clamp01(y) * 100}%`);
    vdia.style.setProperty('--px', `${(clamp01(x) - 0.5) * -14}px`);
    vdia.style.setProperty('--py', `${(clamp01(y) - 0.5) * -10}px`);
  }, { passive: true });
}
function clamp01(v) { return Math.max(0, Math.min(1, v)); }

// Secuencia: foco → cadena cae → titular → % → CTA → datos
requestAnimationFrame(() => {
  hero.classList.add('is-in');
  countUp(hero.querySelector('[data-count]'), 43, { delay: 1250, dur: 1500 });
});

// Interruptor de vitrina
const sw = hero.querySelector('[data-switch]');
const thumb = sw.querySelector('.switch__thumb');
const btns = [...sw.querySelectorAll('button')];
const placeThumb = () => {
  const on = btns.find((b) => b.getAttribute('aria-pressed') === 'true');
  thumb.style.width = on.offsetWidth + 'px';
  thumb.style.transform = `translateX(${on.offsetLeft - 4}px)`;
};
placeThumb();
addEventListener('resize', placeThumb);
document.fonts?.ready.then(placeThumb);

btns.forEach((b) => b.addEventListener('click', () => {
  const v = b.dataset.vit;
  if (hero.dataset.vitrina === v) return;
  lightSwitch(b, () => {
    hero.dataset.vitrina = v;
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    placeThumb();
    stage.setMode(v);
    document.querySelector('meta[name="theme-color"]').content = v === 'dia' ? '#f4ede3' : '#0b0907';
    document.querySelector('.header').dataset.vitrina = scrollY < 40 ? v : document.querySelector('.header').dataset.vitrina;
    document.body.dataset.vitrina = v === 'dia' && scrollY < innerHeight ? 'dia' : 'noche';
  });
  if (v === 'dia') countUp(hero.querySelector('[data-count-dia]'), 35, { delay: 350, dur: 1100 });
  else countUp(hero.querySelector('[data-count]'), 43, { delay: 350, dur: 1100 });
}));
// el header vuelve a "noche" al salir del hero
addEventListener('scroll', () => { if (scrollY > innerHeight * 0.8) document.body.dataset.vitrina = 'noche'; else document.body.dataset.vitrina = hero.dataset.vitrina; }, { passive: true });

/* ---------- Atajos ---------- */
const first = (h, i = 0) => byHandle(h)?.images[i]?.src;
const rail = [
  ['coleccion.html?c=exclusividades-pulsman', 'Exclusividades', first('pulsera-colors-ice')],
  ['coleccion.html?c=ice-deluxe', 'Ice Deluxe', first('cadena-dubai-ice-65cm')],
  ['coleccion.html?c=cadenas', 'Cadenas', first('cadena-cubana-plana-60cm-6mm')],
  ['coleccion.html?c=pulseras', 'Pulseras', first('pulsera-cubana-diamantada-10mm-19cm')],
  ['coleccion.html?c=pulsman-girls', 'Pulsman Girls', first('pulsera-gigi-msk-18cm')],
  ['#regalo', 'Regalos', 'https://pulsman.co/cdn/shop/files/5_Caja.png'],
  ['coleccion.html?c=ofertas', '% Ofertas', first('cadena-militar-diamantada-italiana-rosa-4mm'), 'is-oferta'],
];
document.querySelector('[data-rail]').innerHTML = rail.map(([h, t, s, c]) => `
  <li class="${c || ''}"><a href="${h}"><img src="${img(s, 120)}" alt="" width="52" height="52" loading="lazy"><span class="mono">${t}</span></a></li>`).join('');

/* ---------- Ice Deluxe ---------- */
const ice = PRODUCTS.filter((p) => p.collections.includes('ice-deluxe')).sort((a, b) => Number(b.available) - Number(a.available));
document.querySelector('[data-count-col="ice-deluxe"]').textContent = `${ice.length} piezas`;
const star = byHandle('cadena-dubai-ice-65cm');
const sv = star.variants[0];
document.querySelector('[data-ice]').innerHTML = `
  <a class="feature__hero fade-up" href="producto.html?p=${star.handle}">
    <img src="${img(star.images[0].src, 1200)}" srcset="${srcset(star.images[0].src, [600, 900, 1200, 1600])}" sizes="(max-width:900px) 100vw, 58vw" alt="${esc(star.name)}" loading="lazy" width="${star.images[0].w}" height="${star.images[0].h}">
    <div class="feature__cap">
      <span class="label" style="color:#d9b65c">La que está en vitrina · -${pctOff(sv.price, sv.compare)}%</span>
      <div class="row">
        <h3 class="display d-m" style="color:#f4efe6">${esc(star.name)}</h3>
        <div style="display:grid;gap:.35rem;justify-items:end"><span class="mono" style="color:#b8ae9d">${star.specs.join(' · ')}</span><span class="price"><span class="price__now" style="font-size:1.4rem">${money(sv.price)}</span><s class="price__was" style="color:#8a8070">${money(sv.compare)}</s></span></div>
      </div>
    </div>
  </a>
  <div class="feature__grid">${ice.filter((p) => p !== star).map((p, i) => `<div class="fade-up" style="--d:${i * 0.07}s">${cardHTML(p, { i, sizes: '(max-width:900px) 50vw, 20vw' })}</div>`).join('')}</div>`;

/* ---------- Cadenas por grosor ---------- */
const mmOf = (p) => { const s = p.specs.find((x) => x.endsWith('MM')); return s ? parseFloat(s) : null; };
const cadenas = PRODUCTS.filter((p) => p.kind === 'cadena' && p.collections.includes('cadenas'))
  .sort((a, b) => (mmOf(a) ?? 4.5) - (mmOf(b) ?? 4.5));
const gauges = [...new Set(cadenas.map(mmOf).filter(Boolean))].sort((a, b) => a - b);
const gaugeEl = document.querySelector('[data-gauge]');
gaugeEl.innerHTML = `<button class="chip" type="button" aria-pressed="true" data-mm="all">Todas <span class="n">${cadenas.length}</span></button>` +
  gauges.map((g) => `<button class="chip" type="button" aria-pressed="false" data-mm="${g}"><span class="dot" style="--s:${3 + g * 0.9}px"></span>${g} mm <span class="n">${cadenas.filter((p) => mmOf(p) === g).length}</span></button>`).join('');
const rows = document.querySelector('[data-rows]');
rows.innerHTML = cadenas.map((p, i) => {
  const v = p.variants[0];
  const mm = mmOf(p);
  return `<li class="row-item" data-mm="${mm ?? ''}" style="--mm:${mm ?? 4}">
    <a href="producto.html?p=${p.handle}">
      <img class="th" src="${img(p.images[0]?.src, 160)}" alt="" width="56" height="70" loading="lazy">
      <span class="mono idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="nm">${esc(p.name.replace(/^cadena\s+/i, '').replace(/\s*\d+([.,]\d+)?\s?(cm|mm)\b/gi, '').replace(/\s+/g, ' ').trim())}</span>
      <span class="mono sp">${p.specs.join(' · ') || 'Oro laminado 18K'}</span>
      <span class="price"><span class="price__now">${money(v.price)}</span>${v.compare ? `<s class="price__was">${money(v.compare)}</s>` : ''}</span>
    </a></li>`;
}).join('');
gaugeEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-mm]'); if (!b) return;
  gaugeEl.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
  rows.querySelectorAll('.row-item').forEach((r) => { r.hidden = b.dataset.mm !== 'all' && r.dataset.mm !== b.dataset.mm; });
});
// vitrina del calibre: foto, grosor a tamaño real y precio de la cadena activa
const calib = document.querySelector('[data-calib]');
const cPhoto = calib.querySelector('[data-calib-photo]');
cPhoto.innerHTML = cadenas.map((p, i) => `<img src="${img(p.images[0]?.src, 720)}" srcset="${srcset(p.images[0]?.src, [480, 720, 960])}" sizes="34vw" alt="" loading="lazy" decoding="async" data-i="${i}">`).join('');
const cImgs = [...cPhoto.querySelectorAll('img')];
// cadena vectorial: viewBox de 10 unidades de alto; con "slice" la escala la manda la altura,
// así que al cambiar el alto (grosor en mm) los eslabones crecen y caben menos, sin redibujar
calib.querySelector('[data-calib-bar]').innerHTML = (() => {
  const P = 22; let links = '';
  for (let cx = 10; cx < 600; cx += P) {
    links += `<ellipse cx="${cx}" cy="5" rx="9.1" ry="4.15" fill="none" stroke="url(#cg)" stroke-width="1.7"/>`
      + `<path d="M${cx - 7.2} ${3.2} Q${cx} ${0.4} ${cx + 7.2} ${3.2}" fill="none" stroke="rgba(255,248,225,.75)" stroke-width=".45" stroke-linecap="round"/>`
      + `<rect x="${cx + P / 2 - 7.4}" y="3.55" width="14.8" height="2.9" rx="1.45" fill="url(#eg)"/>`
      + `<path d="M${cx + P / 2 - 5.6} 4.25 H${cx + P / 2 + 5.6}" stroke="rgba(255,250,232,.85)" stroke-width=".4" stroke-linecap="round"/>`
      // el borde derecho del óvalo pasa por delante: el eslabón de canto queda enhebrado
      + `<path d="M${cx + 6.4} 2.05 A9.1 4.15 0 0 1 ${cx + 6.4} 7.95" fill="none" stroke="url(#cg)" stroke-width="1.7" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 600 10" preserveAspectRatio="xMinYMid slice" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9a8"/><stop offset=".3" stop-color="#d4ae5a"/><stop offset=".62" stop-color="#8a6421"/><stop offset=".85" stop-color="#c9a24e"/><stop offset="1" stop-color="#5a3d15"/></linearGradient>
    <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a1c"/><stop offset=".3" stop-color="#e9cf86"/><stop offset=".55" stop-color="#b8923f"/><stop offset="1" stop-color="#4a3210"/></linearGradient>
  </defs>${links}</svg>`;
})();
let cCur = -1;
function selectCadena(i) {
  if (i === cCur || i < 0) return;
  cCur = i;
  const p = cadenas[i], v = p.variants[0], mm = mmOf(p);
  cImgs.forEach((im, k) => { im.classList.toggle('on', k === i); if (Math.abs(k - i) <= 1) im.loading = 'eager'; });
  rows.querySelectorAll('.row-item a').forEach((a, k) => a.classList.toggle('is-on', k === i));
  calib.querySelector('[data-calib-bar]').style.setProperty('--mm', mm ?? 4);
  calib.querySelector('[data-calib-bar]').classList.toggle('is-na', !mm);
  calib.querySelector('[data-calib-mm]').parentElement.lastChild.textContent = mm ? ' tamaño real aprox.' : ' sin dato de grosor';
  calib.querySelector('[data-calib-mm]').textContent = mm ? `${mm} mm` : '—';
  calib.querySelector('[data-calib-name]').textContent = p.name;
  calib.querySelector('[data-calib-price]').innerHTML = `<span class="price__now">${money(v.price)}</span>${v.compare ? `<s class="price__was">${money(v.compare)}</s>` : ''}`;
}
const rowLinks = [...rows.querySelectorAll('.row-item a')];
rowLinks.forEach((a, i) => { a.addEventListener('pointerenter', () => selectCadena(i)); a.addEventListener('focus', () => selectCadena(i)); });
gaugeEl.addEventListener('click', () => { const first = rowLinks.findIndex((a) => !a.parentElement.hidden); cCur = -1; selectCadena(first); });
selectCadena(0);

/* ---------- Pulseras ---------- */
const pulseras = PRODUCTS.filter((p) => p.kind === 'pulsera' && !p.collections.includes('pulsman-girls'))
  .sort((a, b) => Number(b.available) - Number(a.available));
document.querySelector('[data-pulseras]').innerHTML = pulseras.map((p, i) => cardHTML(p, { i, sizes: '(max-width:760px) 70vw, 23vw' })).join('');
initTrack(document.getElementById('pulseras'));

/* ---------- Amanecer (progreso ligado al scroll) ---------- */
const dawn = document.querySelector('[data-dawn]');
if (!reduced) {
  const upd = () => {
    const r = dawn.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    dawn.style.setProperty('--p', p.toFixed(4));
    dawn.style.setProperty('--q', Math.min(1, Math.max(0, (p - 0.5) * 8)).toFixed(3));
  };
  addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  upd();
}

/* ---------- Ella ---------- */
const girls = byHandle('cadena-dije-gratis-girls');
const gigi = byHandle('pulsera-gigi-msk-18cm');
const gift = `<span class="badge-gift"><svg viewBox="0 0 24 24" class="ico" style="width:14px;height:14px" aria-hidden="true"><rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11"/></svg>Dije gratis</span>`;
document.querySelector('[data-ella]').innerHTML = [
  ...girls.variants.map((v, i) => `<div class="fade-up" style="--d:${i * 0.08}s">${cardHTML(girls, { variant: v, i, badge: gift, sizes: '(max-width:900px) 50vw, 28vw' })}</div>`),
  `<div class="fade-up" style="--d:.24s">${cardHTML(gigi, { i: 3, sizes: '(max-width:900px) 50vw, 28vw' })}</div>`,
].join('');

/* ---------- Artistas ---------- */
const artists = [
  ['Westcol', '@westcol', 'topboy_2.png'],
  ['Jsserna', '@jsserna', 'topboy.png'],
  ['Leandro Loaiza', '@leandroloaizam', 'artist-leandroloaizam-916.png'],
  ['Michelle Castro', '@michellecastro', '11.png'],
];
const artEl = document.querySelector('[data-artists]');
artEl.innerHTML = artists.map(([n, h, f], i) => `
  <figure class="artist fade-up" style="--d:${i * 0.08}s;margin:0">
    <img src="https://pulsman.co/cdn/shop/files/${f}?width=600" srcset="https://pulsman.co/cdn/shop/files/${f}?width=400 400w, https://pulsman.co/cdn/shop/files/${f}?width=700 700w" sizes="(max-width:900px) 50vw, 24vw" alt="${n} con su joya Pulsman" loading="lazy" width="900" height="1400">
    <figcaption class="artist__cap"><b>${n}</b><span class="mono">${h}</span></figcaption>
  </figure>`).join('');
// inclinación 3D sutil, solo con puntero fino
if (finePointer && !reduced) {
  artEl.querySelectorAll('.artist').forEach((a) => {
    a.addEventListener('pointermove', (e) => {
      const r = a.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      a.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    a.addEventListener('pointerleave', () => { a.style.transform = ''; });
  });
}

document.querySelectorAll('[data-wa]').forEach((a) => { a.href = document.querySelector('.help').href; a.target = '_blank'; a.rel = 'noopener'; });
initReveal();
