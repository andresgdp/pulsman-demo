/* Componentes compartidos: header, menú, carrito, búsqueda, checkout demo, tarjetas, revelados. */
import { PRODUCTS } from './data.js';
import { cart, money, pctOff, img, srcset, cuotaAddi, RULES } from './store.js';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(pointer: fine)').matches;
const WA = 'https://wa.me/573184646920'; // número público de WhatsApp de pulsman.co

export const ICON = {
  arrow: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  left: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  search: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  bag: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',
  menu: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M5 12h14"/></svg>',
  truck: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
  shield: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
  card: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/></svg>',
  gift: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-1.5-3-5-4-5-1.5S12 9 12 9zm0 0c1.5-3 5-4 5-1.5S12 9 12 9z"/></svg>',
  cash: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  moon: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3a.5.5 0 000-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1 4.9 4.9 0 001 2.6 11.2 11.2 0 004.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 001.7-1.2 2.1 2.1 0 00.1-1.2c0-.1-.2-.2-.4-.3z"/></svg>',
};

const LOGO = 'https://pulsman.co/cdn/shop/files/pulsman-wordmark-corona-removebg-preview.png';

export const NAV = [
  ['coleccion.html?c=cadenas', 'Cadenas'],
  ['coleccion.html?c=pulseras', 'Pulseras'],
  ['coleccion.html?c=ice-deluxe', 'Ice Deluxe'],
  ['coleccion.html?c=pulsman-girls', 'Pulsman Girls', 'is-ella'],
  ['coleccion.html?c=exclusividades-pulsman', 'Exclusividades'],
  ['coleccion.html?c=ofertas', 'Ofertas'],
];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export { esc };

/* ---------- Tarjeta de producto ---------- */
export function cardHTML(p, { i = 0, sizes = '(max-width: 760px) 50vw, 25vw', variant = null, badge = '' } = {}) {
  const v = variant || p.variants[0];
  const off = pctOff(v.price, v.compare);
  const imgs = p.images;
  const vi = variant ? p.variants.indexOf(variant) : -1;
  const main = (vi > 0 && imgs[vi]) ? imgs[vi] : imgs[0];
  const alt = imgs.find((x) => x !== main && x.src !== main.src) || null;
  const name = variant && variant.title !== 'Default Title' ? `${p.name} · ${variant.title}` : p.name;
  const href = `producto.html?p=${p.handle}${variant ? `&v=${variant.id}` : ''}`;
  return `
  <article class="card ${p.available ? '' : 'card--out'}" style="--i:${i}">
    <a href="${href}" class="card__media" aria-label="${esc(name)}">
      ${off ? `<span class="tag tag--off">-${off}%</span>` : ''}
      ${!p.available ? '<span class="tag tag--out">Agotada</span>' : ''}
      ${badge}
      <img class="main" src="${img(main.src, 720)}" srcset="${srcset(main.src)}" sizes="${sizes}" width="${main.w}" height="${main.h}" alt="${esc(name)}" loading="lazy" decoding="async">
      ${alt ? `<img class="alt" src="${img(alt.src, 720)}" srcset="${srcset(alt.src)}" sizes="${sizes}" alt="" loading="lazy" decoding="async">` : ''}
    </a>
    ${p.available ? `<button class="card__quick" type="button" data-quick="${p.handle}" data-variant="${v.id}" aria-label="Agregar ${esc(name)} al carrito">${ICON.plus}</button>` : ''}
    <div class="card__body">
      <h3 class="card__name"><a href="${href}">${esc(name)}</a></h3>
      ${p.specs.length ? `<span class="mono card__specs">${p.specs.join(' · ')}</span>` : ''}
      <div class="price"><span class="price__now">${money(v.price)}</span>${v.compare ? `<s class="price__was">${money(v.compare)}</s>` : ''}</div>
    </div>
  </article>`;
}

/* ---------- Chrome de la página ---------- */
export function mountChrome({ current = '', vitrina = 'noche', overHero = false } = {}) {
  document.documentElement.classList.add('js');
  const promo = `<div class="promo" role="region" aria-label="Promoción"><span>Temporada de Prima: <b>hasta 43% off</b></span><span aria-hidden="true">·</span><span>Envío gratis a todo Colombia</span></div>`;
  const nav = NAV.map(([h, t, cls]) => `<a href="${h}" class="${cls || ''}" ${current && h.endsWith('=' + current) ? 'aria-current="page"' : ''}>${t}</a>`).join('');
  const header = `
  <a class="skip" href="#main">Saltar al contenido</a>
  ${promo}
  <header class="header ${overHero ? 'is-over' : ''}" data-vitrina="${vitrina}">
    <div class="wrap header__in">
      <div style="display:flex;align-items:center;gap:.5rem">
        <button class="icon-btn menu-btn" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="mmenu" data-open-menu>${ICON.menu}</button>
        <a href="index.html" class="logo" aria-label="Pulsman, inicio"><img src="${img(LOGO, 400)}" alt="Pulsman" width="400" height="119"></a>
      </div>
      <nav class="nav" aria-label="Principal">${nav}</nav>
      <div class="header__tools">
        <button class="icon-btn" type="button" data-open-search aria-label="Buscar">${ICON.search}</button>
        <button class="cart-pill" type="button" data-open-cart aria-label="Abrir carrito">${ICON.bag}<span class="cart-pill__txt">Carrito</span><span class="cart-pill__n" data-cart-count>0</span></button>
      </div>
    </div>
  </header>
  <div class="mmenu" id="mmenu" role="dialog" aria-modal="true" aria-label="Menú">
    <button class="icon-btn mmenu__close" type="button" aria-label="Cerrar menú" data-close-menu>${ICON.close}</button>
    ${NAV.map(([h, t], i) => `<a class="display" href="${h}"><span>${t}</span><span class="label">0${i + 1}</span></a>`).join('')}
    <div class="mmenu__foot"><span class="label">Soporte</span><a href="${WA}" target="_blank" rel="noopener">WhatsApp · ¿Dudas con tu pedido?</a></div>
  </div>`;
  document.body.insertAdjacentHTML('afterbegin', header);

  document.body.insertAdjacentHTML('beforeend', `
  <a class="help" href="${WA}" target="_blank" rel="noopener" aria-label="¿Dudas? Escríbenos por WhatsApp">${ICON.wa}<span>¿Dudas?</span></a>
  <div class="drawer" id="drawer" aria-hidden="true">
    <div class="drawer__scrim" data-close-cart></div>
    <aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-t">
      <div class="drawer__head"><h2 id="drawer-t" class="display d-s">Tu pedido</h2><button class="icon-btn" type="button" aria-label="Cerrar carrito" data-close-cart>${ICON.close}</button></div>
      <div class="drawer__body" data-cart-body></div>
      <div class="drawer__foot" data-cart-foot></div>
    </aside>
  </div>
  <dialog id="checkout" aria-labelledby="co-t"><div class="sheet" data-checkout></div></dialog>
  <dialog id="search" aria-label="Buscar"><div class="search">
    <div class="search__field">${ICON.search}<label class="sr-only" for="q">Buscar joyas</label><input id="q" type="search" placeholder="Busca tu joya" autocomplete="off"><button class="icon-btn" type="button" aria-label="Cerrar búsqueda" data-close-search>${ICON.close}</button></div>
    <div class="search__res" data-search-res></div>
  </div></dialog>
  <div class="toast" role="status" aria-live="polite" data-toast></div>`);

  initHeader(overHero);
  initMenu();
  initCart();
  initSearch();
  initQuickAdd();
}

function initHeader(overHero) {
  const h = document.querySelector('.header');
  const on = () => { h.classList.toggle('is-scrolled', scrollY > 40); if (overHero) h.style.top = Math.max(0, 36 - scrollY) + 'px'; };
  on(); addEventListener('scroll', on, { passive: true });
  // si el header pasa sobre una sección de día, cambia de piel
  if ('IntersectionObserver' in window) {
    const zones = [...document.querySelectorAll('[data-vitrina="dia"]:not(.header), .sec--marfil')];
    const io = new IntersectionObserver(() => {
      const y = (h.getBoundingClientRect().bottom) + 1;
      const isDia = zones.some((z) => { const r = z.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
      h.dataset.vitrina = isDia ? 'dia' : (document.body.dataset.vitrina || 'noche');
    }, { rootMargin: '0px 0px -100% 0px', threshold: [0, 1] });
    zones.forEach((z) => io.observe(z));
    addEventListener('scroll', () => {
      const y = (h.getBoundingClientRect().bottom) + 1;
      const isDia = zones.some((z) => { const r = z.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
      const want = isDia ? 'dia' : (document.body.dataset.vitrina || 'noche');
      if (h.dataset.vitrina !== want) h.dataset.vitrina = want;
    }, { passive: true });
  }
}

function initMenu() {
  const m = document.getElementById('mmenu');
  const btn = document.querySelector('[data-open-menu]');
  const open = (v) => { m.classList.toggle('is-open', v); btn.setAttribute('aria-expanded', v); document.body.style.overflow = v ? 'hidden' : ''; if (v) m.querySelector('a').focus(); else btn.focus(); };
  btn.addEventListener('click', () => open(true));
  m.querySelector('[data-close-menu]').addEventListener('click', () => open(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('is-open')) open(false); });
}

/* ---------- Carrito ---------- */
let lastFocus = null;
export function openCart() {
  const d = document.getElementById('drawer');
  lastFocus = document.activeElement;
  d.classList.add('is-open'); d.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => d.querySelector('[data-close-cart].icon-btn').focus(), 50);
}
function closeCart() {
  const d = document.getElementById('drawer');
  d.classList.remove('is-open'); d.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  lastFocus?.focus?.();
}

function renderCart() {
  const body = document.querySelector('[data-cart-body]');
  const foot = document.querySelector('[data-cart-foot]');
  const n = cart.count();
  document.querySelectorAll('[data-cart-count]').forEach((el) => { el.textContent = n; });
  const ls = cart.lines();
  if (!ls.length) {
    body.innerHTML = `<div class="drawer__empty"><p class="display d-m">Tu pedido está vacío</p><p class="lead">Empieza por lo que más se lleva esta temporada.</p><a class="btn btn--oro" href="coleccion.html?c=ofertas">Ver ofertas <span class="btn__meta">hasta 43%</span>${ICON.arrow}</a></div>`;
    foot.innerHTML = '';
    return;
  }
  body.innerHTML = ls.map((l) => `
    <div class="line-item">
      ${l.image ? `<img src="${img(l.image, 200)}" alt="" width="84" height="104" loading="lazy">` : `<div style="width:84px;height:104px;border-radius:10px;background:var(--bg-3);display:grid;place-items:center">${ICON.truck}</div>`}
      <div>
        <div class="line-item__top"><h4>${esc(l.title)}</h4><span class="num">${money(l.price * l.qty)}</span></div>
        ${l.meta ? `<span class="label">${esc(l.meta)}</span>` : ''}
        <div class="line-item__bot">
          <div class="qty" role="group" aria-label="Cantidad de ${esc(l.title)}">
            <button type="button" data-qty="${l.key}" data-d="-1" aria-label="Quitar uno">${ICON.minus}</button>
            <output aria-live="polite">${l.qty}</output>
            <button type="button" data-qty="${l.key}" data-d="1" aria-label="Agregar uno">${ICON.plus}</button>
          </div>
          <button type="button" class="rm" data-rm="${l.key}">Eliminar</button>
        </div>
      </div>
    </div>`).join('');
  const t = cart.totals();
  body.insertAdjacentHTML('beforeend', `
    <fieldset class="pay">
      <legend class="label">¿Cómo quieres pagar?</legend>
      ${payOptions(t.sub, t.pago, 'cart')}
    </fieldset>`);
  foot.innerHTML = `
    <dl class="sum">
      <dt>Subtotal</dt><dd>${money(t.sub)}</dd>
      ${t.ahorro ? `<div class="save" style="display:contents"><dt>Ahorras en precios Prima</dt><dd>−${money(t.ahorro)}</dd></div>` : ''}
      ${t.anticipado ? `<div class="save" style="display:contents"><dt>10% pagando anticipado</dt><dd>−${money(t.anticipado)}</dd></div>` : ''}
      <dt>Envío</dt><dd>Gratis</dd>
      <div class="tot" style="display:contents"><dt>Total</dt><dd>${money(t.total)}</dd></div>
    </dl>
    <button class="btn btn--oro btn--block" type="button" data-checkout-open>Finalizar compra <span class="btn__meta">${money(t.total)}</span>${ICON.arrow}</button>`;
}

export function payOptions(amount, selected, name) {
  const anticipado = Math.round(amount * RULES.descuentoAnticipado);
  const opts = [
    ['online', 'Paga en línea · 10% menos', 'Tarjeta, PSE, Bancolombia o Mercado Pago', `−${money(anticipado)}`],
    ['addi', `<span class="addi-mark">addi</span>Paga a cuotas`, `Hasta ${RULES.cuotasAddi} cuotas de ${money(cuotaAddi(amount))}*`, ''],
    ['cod', 'Contra entrega', `En Cali pagas todo al recibir. Resto del país: anticipo de ${money(RULES.anticipoContraEntrega)} que se descuenta del total.`, ''],
  ];
  return opts.map(([v, t, s, a]) => `
    <label><input type="radio" name="pago-${name}" value="${v}" ${selected === v ? 'checked' : ''} data-pago><span class="radio" aria-hidden="true"></span><span><b>${t}</b><small>${s}</small></span><span class="amt">${a}</span></label>`).join('');
}

function initCart() {
  cart.on(renderCart);
  renderCart();
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-close-cart]');
    if (!t) return;
    if (t.matches('[data-open-cart]')) openCart();
    else if (t.matches('[data-close-cart]')) closeCart();
    else if (t.matches('[data-qty]')) { const l = cart.get().items.find((i) => i.key === t.dataset.qty); cart.setQty(t.dataset.qty, l.qty + Number(t.dataset.d)); }
    else if (t.matches('[data-rm]')) cart.remove(t.dataset.rm);
    else if (t.matches('[data-checkout-open]')) openCheckout();
  });
  document.addEventListener('change', (e) => { if (e.target.matches('[data-pago]') && e.target.name === 'pago-cart') cart.setPago(e.target.value); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('drawer').classList.contains('is-open')) closeCart(); });
}

function openCheckout() {
  const t = cart.totals();
  const d = document.getElementById('checkout');
  const label = { online: 'Pago en línea con 10% menos', addi: 'Addi · cuotas', cod: 'Contra entrega' }[t.pago];
  d.querySelector('[data-checkout]').innerHTML = `
    <div class="sheet__head"><div><span class="demo-flag mono">Demo · no procesa pagos</span><h2 id="co-t" class="display d-m" style="margin-top:1rem">Así sigue tu compra</h2></div><button class="icon-btn" type="button" aria-label="Cerrar" data-close-co>${ICON.close}</button></div>
    <p class="lead">En la versión final este botón lleva al <b>checkout seguro de Shopify</b>, el mismo que usa hoy pulsman.co, con el medio de pago elegido.</p>
    <dl class="sum">
      <dt>Medio de pago</dt><dd>${label}</dd>
      <dt>Productos</dt><dd>${cart.count()}</dd>
      ${t.anticipado ? `<dt>10% pagando anticipado</dt><dd>−${money(t.anticipado)}</dd>` : ''}
      ${t.pago === 'cod' ? `<dt>Anticipo fuera de Cali</dt><dd>${money(RULES.anticipoContraEntrega)}</dd>` : ''}
      ${t.pago === 'addi' ? `<dt>Cuota estimada</dt><dd>6 × ${money(cuotaAddi(t.total))}</dd>` : ''}
      <div class="tot" style="display:contents"><dt>Total</dt><dd>${money(t.total)}</dd></div>
    </dl>
    <p class="note">*Valor dividido en 6. Aprobación e intereses según las condiciones de Addi.</p>
    <button class="btn btn--oro btn--block" type="button" data-close-co>Entendido <span class="btn__meta">volver a la tienda</span>${ICON.arrow}</button>`;
  d.showModal();
  d.querySelectorAll('[data-close-co]').forEach((b) => b.addEventListener('click', () => d.close()));
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); }, { once: true });
}

/* ---------- Agregar rápido + toast ---------- */
export function toast(msg, image) {
  const t = document.querySelector('[data-toast]');
  t.innerHTML = `${image ? `<img src="${img(image, 120)}" alt="">` : ''}<span>${msg}</span><button class="btn--ghost btn" style="min-height:36px;color:#17120a" type="button" data-open-cart><span class="u">Ver pedido</span></button>`;
  t.classList.add('is-on');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('is-on'), 3200);
}
export function bumpCount() {
  document.querySelectorAll('[data-cart-count]').forEach((el) => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
}
function initQuickAdd() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-quick]');
    if (!b) return;
    e.preventDefault();
    const p = PRODUCTS.find((x) => x.handle === b.dataset.quick);
    cart.add({ handle: p.handle, variantId: Number(b.dataset.variant) });
    bumpCount();
    toast(`${esc(p.name)} agregada`, p.images[0]?.src);
  });
}

/* ---------- Búsqueda ---------- */
function initSearch() {
  const d = document.getElementById('search');
  const q = d.querySelector('#q');
  const res = d.querySelector('[data-search-res]');
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const draw = () => {
    const v = norm(q.value.trim());
    const list = (v ? PRODUCTS.filter((p) => norm(p.title + ' ' + p.specs.join(' ')).includes(v)) : PRODUCTS.slice(0, 4)).slice(0, 8);
    res.innerHTML = list.length ? list.map((p, i) => cardHTML(p, { i, sizes: '200px' })).join('') : `<p class="lead">No encontramos “${esc(q.value)}”. Prueba con “cadena”, “pulsera” o “ice”.</p>`;
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-search]')) { draw(); d.showModal(); q.focus(); }
    if (e.target.closest('[data-close-search]') || e.target === d) d.close();
  });
  q.addEventListener('input', draw);
}

/* ---------- Revelado al hacer scroll ---------- */
export function initReveal(root = document) {
  const els = root.querySelectorAll('.fade-up, .reveal-line');
  if (reduced || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -12% 0px' });
  els.forEach((e) => { if (!e.closest('[data-intro]')) io.observe(e); });
}

/* ---------- Carrusel arrastrable ---------- */
export function initTrack(section) {
  const tr = section.querySelector('.track');
  if (!tr) return;
  const prev = section.querySelector('[data-prev]'), next = section.querySelector('[data-next]');
  const bar = section.querySelector('.track-progress i');
  const step = () => tr.querySelector('.card')?.getBoundingClientRect().width + 20 || 300;
  const upd = () => {
    const max = tr.scrollWidth - tr.clientWidth;
    if (prev) prev.disabled = tr.scrollLeft < 4;
    if (next) next.disabled = tr.scrollLeft > max - 4;
    if (bar) { const vis = tr.clientWidth / tr.scrollWidth; bar.style.width = vis * 100 + '%'; bar.style.transform = `translateX(${(tr.scrollLeft / Math.max(1, max)) * (1 / vis - 1) * 100}%)`; }
  };
  prev?.addEventListener('click', () => tr.scrollBy({ left: -step() * 2, behavior: reduced ? 'auto' : 'smooth' }));
  next?.addEventListener('click', () => tr.scrollBy({ left: step() * 2, behavior: reduced ? 'auto' : 'smooth' }));
  tr.addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  upd();
  if (!finePointer) return;
  let down = false, sx = 0, sl = 0, moved = 0;
  tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = tr.scrollLeft; moved = 0; });
  addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.abs(dx); if (moved > 6) tr.classList.add('is-drag'); tr.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => tr.classList.remove('is-drag'), 0); });
}

/* ---------- Contador numérico ---------- */
export function countUp(el, to, { dur = 1400, delay = 0 } = {}) {
  if (reduced) { el.textContent = to; return; }
  el.textContent = '0';
  setTimeout(() => {
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(2, -10 * k);
      el.textContent = Math.round(to * (k >= 1 ? 1 : e));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, delay);
}

/* ---------- Transición de vitrina con luz circular ---------- */
export function lightSwitch(originEl, apply) {
  const r = originEl?.getBoundingClientRect();
  if (r) {
    document.documentElement.style.setProperty('--vx', `${r.left + r.width / 2}px`);
    document.documentElement.style.setProperty('--vy', `${r.top + r.height / 2}px`);
  }
  if (!document.startViewTransition || reduced) { apply(); return; }
  document.startViewTransition(apply);
}
