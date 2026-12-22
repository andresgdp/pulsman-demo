/* Estado del carrito (demo): localStorage. En Shopify se reemplaza por /cart/*.js */
import { PRODUCTS, UPSELLS } from './data.js';

const KEY = 'pls-demo-cart-v1';
const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
export const money = (v) => '$' + nf.format(Math.round(v));
export const pctOff = (p, c) => (c && c > p ? Math.round((1 - p / c) * 100) : 0);
export const cuotaAddi = (v) => Math.round(v / 6 / 100) * 100;

// Reglas comerciales publicadas en pulsman.co
export const RULES = {
  descuentoAnticipado: 0.1,        // "10% menos pagando anticipado"
  anticipoContraEntrega: 20000,     // fuera de Cali
  cuotasAddi: 6,
};

export const byHandle = (h) => PRODUCTS.find((p) => p.handle === h);
export const upsellsFor = (h) => UPSELLS.filter((u) => u.prods === 'all' || u.prods.includes(h));

export function img(src, w) {
  if (!src) return '';
  return `${src}${src.includes('?') ? '&' : '?'}width=${w}`;
}
export function srcset(src, widths = [360, 540, 720, 960, 1200]) {
  return widths.map((w) => `${img(src, w)} ${w}w`).join(', ');
}

/* ---------- Carrito ---------- */
function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { items: [], pago: 'online' }; }
  catch { return { items: [], pago: 'online' }; }
}
let state = read();
const subs = new Set();
function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  subs.forEach((f) => f(state));
}
export const cart = {
  get: () => state,
  on(f) { subs.add(f); return () => subs.delete(f); },
  count: () => state.items.reduce((a, i) => a + i.qty, 0),
  add({ handle, variantId, qty = 1, extra = null }) {
    const key = extra ? `x:${extra.title}` : `${handle}:${variantId}`;
    const found = state.items.find((i) => i.key === key);
    if (found) found.qty += qty;
    else state.items.push({ key, handle, variantId, qty, extra });
    save();
  },
  setQty(key, qty) {
    const it = state.items.find((i) => i.key === key);
    if (!it) return;
    it.qty = Math.max(0, qty);
    if (!it.qty) state.items = state.items.filter((i) => i.key !== key);
    save();
  },
  remove(key) { state.items = state.items.filter((i) => i.key !== key); save(); },
  setPago(p) { state.pago = p; save(); },
  lines() {
    return state.items.map((i) => {
      if (i.extra) return { ...i, title: i.extra.title, meta: 'Complemento', price: i.extra.price, compare: null, image: i.extra.img };
      const p = byHandle(i.handle);
      if (!p) return null;
      const v = p.variants.find((x) => x.id === i.variantId) || p.variants[0];
      return { ...i, title: p.name, meta: [v.title !== 'Default Title' ? v.title : null, ...p.specs].filter(Boolean).join(' · '), price: v.price, compare: v.compare, image: p.images[0]?.src };
    }).filter(Boolean);
  },
  totals() {
    const ls = this.lines();
    const sub = ls.reduce((a, l) => a + l.price * l.qty, 0);
    const antes = ls.reduce((a, l) => a + (l.compare || l.price) * l.qty, 0);
    const pago = state.pago;
    const anticipado = pago === 'online' ? Math.round(sub * RULES.descuentoAnticipado) : 0;
    const total = sub - anticipado;
    return { sub, ahorro: antes - sub, anticipado, total, pago };
  },
};
window.addEventListener('storage', (e) => { if (e.key === KEY) { state = read(); subs.forEach((f) => f(state)); } });
