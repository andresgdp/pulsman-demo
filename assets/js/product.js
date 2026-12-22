import { PRODUCTS } from './data.js';
import { byHandle, money, pctOff, img, srcset, cart, upsellsFor, RULES, cuotaAddi } from './store.js';
import { proofSections, initProof } from './proof.js';
import { mountChrome, cardHTML, initReveal, initTrack, payOptions, toast, bumpCount, openCart, esc, ICON, reduced, finePointer } from './ui.js';

const params = new URLSearchParams(location.search);
const p = byHandle(params.get('p')) || byHandle('cadena-dubai-ice-65cm');
let v = p.variants.find((x) => String(x.id) === params.get('v')) || p.variants.find((x) => x.available) || p.variants[0];
const dia = p.collections.includes('pulsman-girls');
if (dia) { document.body.dataset.vitrina = 'dia'; document.querySelector('meta[name="theme-color"]').content = '#f4ede3'; }
document.title = `${p.name} · Pulsman`;

const colName = { 'ice-deluxe': 'Ice Deluxe', cadenas: 'Cadenas', 'pulsman-girls': 'Pulsman Girls', 'exclusividades-pulsman': 'Exclusividades', ofertas: 'Ofertas' };
const col = p.collections.find((c) => c !== 'ofertas') || (p.kind === 'pulsera' ? 'pulseras' : 'cadenas');
const colLabel = colName[col] || (p.kind === 'pulsera' ? 'Pulseras' : 'Cadenas');
const ups = upsellsFor(p.handle);
const material = /18k/i.test(p.title) || p.bullets.some((b) => /18k/i.test(b)) ? 'ORO LAMINADO 18K' : null;
const specs = [...p.specs, material].filter(Boolean);

const main = document.querySelector('[data-product]');
main.innerHTML = `
<div class="wrap pdp">
  <nav class="crumbs mono" aria-label="Ruta"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><a href="coleccion.html?c=${col}">${colLabel}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
  <div class="pdp__grid">
    <div>
      <div class="gallery">
        <div class="gallery__thumbs" role="list">${p.images.map((im, i) => `<button type="button" role="listitem" data-i="${i}" aria-label="Ver foto ${i + 1} de ${p.images.length}" aria-current="${i === 0}"><img src="${img(im.src, 160)}" alt="" width="76" height="95" loading="lazy"></button>`).join('')}</div>
        <div class="gallery__main" data-main aria-label="Galería de ${esc(p.name)}" tabindex="0">${p.images.map((im, i) => `<img class="${i === 0 ? 'on' : ''}" src="${img(im.src, 1100)}" srcset="${srcset(im.src, [540, 800, 1100, 1500])}" sizes="(max-width:900px) 100vw, 52vw" alt="${esc(p.name)} · foto ${i + 1}" width="${im.w}" height="${im.h}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>`).join('')}</div>
      </div>
      <div class="gallery__dots" aria-hidden="true">${p.images.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
    </div>

    <div class="info">
      <div style="display:grid;gap:1rem">
        <h1 class="display info__name">${esc(p.name)}</h1>
        ${specs.length ? `<div class="specline mono">${specs.map((s) => `<span>${s}</span>`).join('')}</div>` : ''}
      </div>

      <div class="bigprice" aria-live="polite" data-price></div>

      ${p.variants.length > 1 ? `<div style="display:grid;gap:.75rem"><span class="label">Elige tu cadena</span><div class="variants" role="radiogroup" aria-label="Variante">${p.variants.map((x) => `<button class="chip" type="button" role="radio" aria-checked="${x.id === v.id}" aria-pressed="${x.id === v.id}" data-variant="${x.id}" ${x.available ? '' : 'disabled'}>${esc(x.title)}</button>`).join('')}</div></div>` : ''}

      <fieldset class="pay" data-pay><legend class="label">¿Cómo quieres pagar?</legend></fieldset>

      ${ups.length ? `<div style="display:grid;gap:.75rem"><span class="label">Complementa tu pedido · opcional</span><div class="addons">${ups.map((u, i) => `
        <label class="addon"><span>${u.img ? `<img src="${img(u.img, 160)}" alt="" width="56" height="56" loading="lazy">` : `<span class="ph">${ICON.truck}</span>`}</span>
          <span><b style="font-size:.92rem">${esc(u.title)}</b><small>${esc(u.desc)}</small></span>
          <span style="display:flex;align-items:center;gap:.75rem"><span class="amt">+${money(u.price)}</span><input type="checkbox" data-addon="${i}" aria-label="Agregar ${esc(u.title)}"></span></label>`).join('')}</div></div>` : ''}

      <div class="buybox" data-buybox>
        ${p.available && v.available
          ? `<button class="btn btn--oro btn--block" type="button" data-add>Agregar al pedido <span class="btn__meta" data-cta-meta></span>${ICON.arrow}</button>`
          : `<button class="btn btn--line btn--block" type="button" disabled>Agotada</button><a class="btn btn--line btn--block" data-wa-notify target="_blank" rel="noopener">Avísame cuando vuelva <span class="btn__meta">WhatsApp</span>${ICON.arrow}</a>`}
        <p class="note" data-cta-note></p>
      </div>

      <div class="mini-trust">
        <div>${ICON.truck}<span>Envío gratis a todo Colombia</span></div>
        <div>${ICON.shield}<span>Garantía de 1 año por cambio de tono</span></div>
        <div>${ICON.gift}<span>Empaque premium de regalo</span></div>
      </div>

      <div class="acc">
        <details open><summary>Descripción ${ICON.plus}</summary><div class="acc__in">${p.lead.map((l) => `<p style="margin:0">${esc(l)}</p>`).join('') || `<p style="margin:0">${esc(p.name)} en oro laminado.</p>`}${p.bullets.length ? `<ul>${p.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div></details>
        <details><summary>Envíos y contra entrega ${ICON.plus}</summary><div class="acc__in"><p style="margin:0"><b>Pagando en línea:</b> envío gratis. Tarjeta, PSE, Bancolombia o Mercado Pago.</p><p style="margin:0"><b>Contra entrega:</b> en Cali no necesitas abono; te llega el mismo día hábil o al siguiente y pagas todo al recibir. En el resto del país pedimos un abono de ${money(RULES.anticipoContraEntrega)} para asegurar tu envío, que se descuenta del total.</p></div></details>
        <details><summary>Cuidado y garantía ${ICON.plus}</summary><div class="acc__in"><p style="margin:0">Para conservar tu garantía, hazle mantenimiento básico cada semana y evita perfumes, cremas y sudor excesivo.</p></div></details>
      </div>
    </div>
  </div>
</div>

${proofSections({ price: v.price, name: p.name, dia })}

<section class="sec sec--noche" aria-labelledby="rel-t" id="rel">
  <div class="wrap">
    <div class="sec-head"><div><h2 id="rel-t" class="display d-l">${p.kind === 'pulsera' ? 'Más pulseras' : 'Más cadenas'} que te pueden gustar</h2></div>
      <div class="sec-head__aside" style="justify-items:end"><div class="track-nav"><button type="button" data-prev aria-label="Anteriores">${ICON.left}</button><button type="button" data-next aria-label="Siguientes">${ICON.right}</button></div></div></div>
    <div class="track" data-rel></div>
    <div class="track-progress" aria-hidden="true"><i></i></div>
  </div>
</section>

<div class="buybar" data-buybar aria-hidden="true">
  <div style="display:grid;line-height:1.1"><span class="num" style="font-weight:600;font-size:1.05rem" data-bb-price></span><span class="label" data-bb-meta></span></div>
  ${p.available ? `<button class="btn btn--oro" type="button" data-add tabindex="-1">Agregar ${ICON.arrow}</button>` : ''}
</div>`;

/* ---------- Precio, pago y CTA en vivo ---------- */
const payEl = main.querySelector('[data-pay]');
function paint() {
  const off = pctOff(v.price, v.compare);
  main.querySelector('[data-price]').innerHTML = `<span class="now">${money(v.price)}</span>${v.compare ? `<s class="was">${money(v.compare)}</s><span class="off">-${off}% · ahorras ${money(v.compare - v.price)}</span>` : ''}`;
  const pago = cart.get().pago;
  payEl.innerHTML = `<legend class="label">¿Cómo quieres pagar?</legend>${payOptions(v.price, pago, 'pdp')}`;
  const meta = main.querySelector('[data-cta-meta]');
  const note = main.querySelector('[data-cta-note]');
  const line = { online: [money(Math.round(v.price * (1 - RULES.descuentoAnticipado))), 'Con 10% menos pagando en línea. Envío gratis.'], addi: [`6 × ${money(cuotaAddi(v.price))}`, '*Valor dividido en 6. Aprobación e intereses según las condiciones de Addi.'], cod: [money(v.price), 'Pagas al recibir. Fuera de Cali, anticipo de $20.000 que se descuenta del total.'] }[pago];
  if (meta) meta.textContent = line[0];
  if (note) note.textContent = line[1];
  main.querySelector('[data-bb-price]').textContent = money(v.price);
  main.querySelector('[data-bb-meta]').textContent = { online: 'En línea −10%', addi: 'Addi · 6 cuotas', cod: 'Contra entrega' }[pago];
}
paint();
payEl.addEventListener('change', (e) => { if (e.target.matches('[data-pago]')) { cart.setPago(e.target.value); paint(); payEl.querySelector(`input[value="${e.target.value}"]`).focus(); } });

/* ---------- Variantes ---------- */
main.querySelectorAll('[data-variant]').forEach((b) => b.addEventListener('click', () => {
  v = p.variants.find((x) => x.id === Number(b.dataset.variant));
  main.querySelectorAll('[data-variant]').forEach((x) => { const on = x === b; x.setAttribute('aria-checked', on); x.setAttribute('aria-pressed', on); });
  const idx = p.variants.indexOf(v);
  if (p.images[idx]) show(idx);
  history.replaceState(null, '', `?p=${p.handle}&v=${v.id}`);
  paint();
}));

/* ---------- Galería ---------- */
const mainEl = main.querySelector('[data-main]');
const imgs = [...mainEl.querySelectorAll('img')];
const thumbs = [...main.querySelectorAll('.gallery__thumbs button')];
const dots = [...main.querySelectorAll('.gallery__dots i')];
let cur = 0;
function show(i) {
  cur = i;
  imgs.forEach((im, k) => im.classList.toggle('on', k === i));
  thumbs.forEach((t, k) => t.setAttribute('aria-current', String(k === i)));
  dots.forEach((d, k) => d.classList.toggle('on', k === i));
  if (matchMedia('(max-width: 900px)').matches) mainEl.scrollTo({ left: mainEl.clientWidth * i, behavior: reduced ? 'auto' : 'smooth' });
}
thumbs.forEach((t) => t.addEventListener('click', () => show(Number(t.dataset.i))));
mainEl.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show((cur + 1) % imgs.length); if (e.key === 'ArrowLeft') show((cur - 1 + imgs.length) % imgs.length); });
mainEl.addEventListener('scroll', () => { if (!matchMedia('(max-width: 900px)').matches) return; const i = Math.round(mainEl.scrollLeft / mainEl.clientWidth); if (i !== cur) { cur = i; dots.forEach((d, k) => d.classList.toggle('on', k === i)); } }, { passive: true });
// lupa: clic para acercar, el punto de enfoque sigue al cursor
if (finePointer) {
  mainEl.addEventListener('click', () => mainEl.classList.toggle('is-zoom'));
  mainEl.addEventListener('pointermove', (e) => { const r = mainEl.getBoundingClientRect(); imgs[cur].style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; });
  mainEl.addEventListener('pointerleave', () => mainEl.classList.remove('is-zoom'));
}

/* ---------- Agregar ---------- */
function flyToCart(from) {
  if (reduced) return;
  const src = imgs[cur];
  const target = document.querySelector('.cart-pill');
  if (!src || !target) return;
  const a = src.getBoundingClientRect(), b = target.getBoundingClientRect();
  const ghost = src.cloneNode();
  Object.assign(ghost.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', objectFit: 'cover', borderRadius: '22px', zIndex: 90, pointerEvents: 'none', opacity: '1', transform: 'none', transition: 'transform .8s cubic-bezier(.16,1,.3,1), opacity .8s, border-radius .8s' });
  document.body.append(ghost);
  requestAnimationFrame(() => {
    const s = 36 / a.width;
    ghost.style.transformOrigin = '0 0';
    ghost.style.transform = `translate(${b.left + b.width / 2 - 18 - a.left}px, ${b.top + b.height / 2 - 18 - a.top}px) scale(${s})`;
    ghost.style.borderRadius = '400px';
    ghost.style.opacity = '.2';
  });
  setTimeout(() => ghost.remove(), 850);
}
main.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  cart.add({ handle: p.handle, variantId: v.id });
  main.querySelectorAll('[data-addon]:checked').forEach((c) => {
    const u = ups[Number(c.dataset.addon)];
    cart.add({ handle: null, variantId: null, extra: { title: u.title, price: u.price, img: u.img } });
    c.checked = false;
  });
  flyToCart(b);
  setTimeout(() => { bumpCount(); openCart(); }, reduced ? 0 : 650);
});

/* ---------- Barra fija en celular ---------- */
const buybar = main.querySelector('[data-buybar]');
const box = main.querySelector('[data-buybox]');
const help = () => document.querySelector('.help');
new IntersectionObserver(([en]) => {
  const on = !en.isIntersecting && en.boundingClientRect.top < 0;
  buybar.classList.toggle('is-on', on);
  buybar.setAttribute('aria-hidden', String(!on));
  // el soporte no se apila sobre la acción principal
  if (matchMedia('(max-width: 900px)').matches) help()?.classList.toggle('is-hidden', on);
}).observe(box);

/* ---------- Relacionados ---------- */
const rel = PRODUCTS.filter((x) => x.kind === p.kind && x.handle !== p.handle).sort((a, b) => Number(b.available) - Number(a.available)).slice(0, 10);
main.querySelector('[data-rel]').innerHTML = rel.map((x, i) => cardHTML(x, { i, sizes: '(max-width:760px) 70vw, 23vw' })).join('');

mountChrome({ current: col, vitrina: dia ? 'dia' : 'noche' });
const wa = document.querySelector('.help')?.href;
main.querySelectorAll('[data-wa-notify]').forEach((a) => { a.href = `${wa}?text=${encodeURIComponent(`Hola, quiero saber cuándo vuelve: ${p.name}`)}`; });
initTrack(document.getElementById('rel'));
initProof(main);
initReveal();
