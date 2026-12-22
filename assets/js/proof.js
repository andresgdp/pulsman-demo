/* =========================================================
   Bloques de confianza que el sitio real muestra al final de cada ficha
   (artistas, precio justo, "Sí cumplimos", preguntas frecuentes),
   rediseñados. Todo el contenido sale de pulsman.co; las citas de clientes
   se transcribieron de las capturas de WhatsApp que publica la tienda,
   sin nombres ni números.
   ========================================================= */
import { money } from './store.js';
import { esc, ICON, finePointer } from './ui.js';

const CDN = 'https://pulsman.co/cdn/shop/files/';

export const ARTISTS = [
  ['Westcol', 'westcol', 'Streamer', 'topboy_2.png'],
  ['Jsserna', 'jsserna', 'Artista', 'topboy.png'],
  ['Leandro Loaiza', 'leandroloaizam', 'Influencer y streamer', 'artist-leandroloaizam-916.png'],
  ['El Chantyy', 'elchantyy', 'Influencer y streamer', 'artist-elchantyy-916.png'],
  ['Michelle Castro', 'michellecastro', 'Artista', '11.png'],
  ['Natu', 'natu', 'Artista', '5.png'],
  ['Basicnea', 'basicnea', 'Artista', '7.png'],
  ['Topboy', 'topboy', 'Cantante', '1.png'],
  ['Reboll333', 'reboll333', 'Cantante', '3.png'],
  ['Fharidonthebeat', 'fharidonthebeat', 'Productor musical', '9.png'],
  ['10qui', '10qui', 'Artista', '8.png'],
  ['Esteban Rojas', 'estebanrojas', 'Artista', '2.png'],
  ['Keicy', 'keicy', 'Influencer', '6.png'],
  ['Julisann', 'julisann', 'Artista', '10.png'],
];

// transcritas literalmente (solo tildes y puntuación)
const RECIBIDOS = [
  { d: '14 feb', item: 'Pulsera', q: 'Recibí la pulsera en perfecto estado. Está muy bonita.' },
  { d: '20 jun', item: 'Cadena', q: 'Ya recibí la cadena. Muy bonita, muchas gracias.' },
  { d: '15 jul', item: 'Joya', q: 'Ya me llegó. Mi joya está muy linda.' },
  { d: '16 may', item: 'Envío', q: 'Muy bien, muy bonita, me gustó bastante.' },
  { d: '7 jul', item: 'Cadena', q: 'Ya me llegó la cadena, muchas gracias.' },
  { d: '12 nov', item: 'Pedido', q: 'Ya me llegó. La veo muy bonita.' },
  { d: 'WhatsApp', item: 'Pedido', q: 'Ya me llegó el pedido y está súper. La jota está hermosa.' },
];

const FAQ = [
  ['¿De qué material son las joyas?', 'Oro laminado de 18k: una aleación de alta calidad con un porcentaje real de oro de 18 quilates. Visualmente es indistinguible del oro macizo, pero mucho más accesible. Cada pieza tiene garantía de 1 año que cubre cambios de tono, desgaste natural o reacciones alérgicas. No aplica para pruebas de ácido ni pruebas abrasivas.'],
  ['¿Las joyas dan alergia?', 'No, son 100% antialérgicas. Al ser libres de níquel, uno de los principales causantes de irritación, son seguras incluso para pieles sensibles.'],
  ['¿Resisten el agua? ¿Cambian de tono?', 'Están hechas para el uso diario sin perder brillo ni tono, con el cuidado adecuado. Puedes usarlas en el mar o la piscina, con lociones y con sudor. Resisten el uso, pero no el abuso.'],
  ['¿Cómo hacen el envío?', 'Con Servientrega y Coordinadora, transportadoras con las que trabajamos hace más de 5 años. La entrega tarda de 3 a 5 días hábiles según la ciudad, y muchas veces antes. Si pagas por adelantado, tu pedido sale de inmediato.'],
];

/* ---------- Artistas ---------- */
function artistsHTML() {
  return `
<section class="sec sec--noche-2 roster-sec" aria-labelledby="art-t" id="artistas">
  <div class="wrap">
    <div class="sec-head">
      <div><h2 id="art-t" class="display d-m fade-up">La imagen importa.<br>Ellos lo saben.</h2></div>
      <div class="sec-head__aside fade-up"><p class="lead">Artistas, creadores e influencers eligen Pulsman para complementar su imagen. Cuando tu presencia habla antes que tú, cada detalle cuenta.</p></div>
    </div>
    <div class="roster" data-roster>
      <div class="roster__stage" aria-hidden="true">
        ${ARTISTS.map(([n, , , f], i) => `<img class="${i === 0 ? 'on' : ''}" src="${CDN}${f}?width=760" srcset="${CDN}${f}?width=480 480w, ${CDN}${f}?width=760 760w" sizes="(max-width:900px) 80vw, 34vw" alt="" width="1080" height="1920" loading="lazy" decoding="async">`).join('')}
        <span class="roster__count mono" data-roster-n>01 / ${String(ARTISTS.length).padStart(2, '0')}</span>
      </div>
      <ol class="roster__list" role="list">
        ${ARTISTS.map(([n, h, r], i) => `
        <li><a href="https://www.instagram.com/${h}" target="_blank" rel="noopener" data-i="${i}" ${i === 0 ? 'aria-current="true"' : ''}>
          <span class="mono roster__i">${String(i + 1).padStart(2, '0')}</span>
          <span class="roster__n">${esc(n)}</span>
          <span class="roster__r mono">${esc(r)}<span class="roster__h">@${esc(h)}</span></span>
        </a></li>`).join('')}
      </ol>
    </div>
  </div>
</section>`;
}

function initRoster(root) {
  const el = root.querySelector('[data-roster]');
  if (!el) return;
  const imgs = [...el.querySelectorAll('.roster__stage img')];
  const links = [...el.querySelectorAll('.roster__list a')];
  const n = el.querySelector('[data-roster-n]');
  const total = String(ARTISTS.length).padStart(2, '0');
  let cur = 0;
  const show = (i) => {
    if (i === cur) return;
    cur = i;
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    n.textContent = `${String(i + 1).padStart(2, '0')} / ${total}`;
  };
  links.forEach((a, i) => {
    a.addEventListener('pointerenter', () => show(i));
    a.addEventListener('focus', () => show(i));
  });
  // en celular, sin hover: el nombre que cruza el centro de la pantalla manda
  if (!finePointer && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show(Number(e.target.dataset.i)); }), { rootMargin: '-45% 0px -45% 0px' });
    links.forEach((a) => io.observe(a));
  }
}

/* ---------- Precio justo ---------- */
// escala logarítmica de $10.000 a $4.000.000
const LMIN = Math.log10(10000), LMAX = Math.log10(4000000);
const pos = (v) => ((Math.log10(v) - LMIN) / (LMAX - LMIN)) * 100;

function pricingHTML(price, name) {
  const tiers = [
    { k: 'Bisutería / fantasía', r: '$20–60 mil', a: 20000, b: 60000 },
    { k: 'Pulsman', r: '$150–350 mil', a: 150000, b: 350000, me: true },
    { k: 'Joyería fina · oro macizo 18K', r: '$2.000.000+', a: 2000000, b: 4000000, open: true },
  ];
  // el marcador solo aparece si el precio cae dentro del rango que declara la tienda
  const inBand = price >= 150000 && price <= 350000;
  return `
<section class="sec sec--marfil" aria-labelledby="fair-t" id="precio-justo">
  <div class="wrap">
    <div class="sec-head">
      <div><h2 id="fair-t" class="display d-m fade-up">Calidad premium,<br>sin el precio premium.</h2></div>
      <div class="sec-head__aside fade-up"><p class="lead">Los mismos acabados y materiales que las joyerías de lujo, directo a ti y sin intermediarios.</p></div>
    </div>
    <div class="fair fade-up" data-fair>
      <div class="fair__scale" role="img" aria-label="Bisutería de $20.000 a $60.000; Pulsman de $150.000 a $350.000; joyería fina en oro macizo desde $2.000.000. ${inBand ? `${esc(name)} cuesta ${money(price)}.` : ''}">
        <div class="fair__rail"></div>
        ${tiers.map((t) => `<div class="fair__band ${t.me ? 'is-me' : ''} ${t.open ? 'is-open' : ''}" style="--a:${pos(t.a)}%;--b:${pos(t.b)}%"></div>`).join('')}
        ${inBand ? `<div class="fair__pin" style="--x:${pos(price)}%"><span class="mono">Esta pieza</span><b class="num">${money(price)}</b></div>` : ''}
        ${[10000, 100000, 1000000].map((v) => `<span class="fair__tick mono" style="--x:${pos(v)}%">${v >= 1e6 ? '$1M' : '$' + v / 1000 + ' mil'}</span>`).join('')}
      </div>
      <ul class="fair__legend" role="list">
        ${tiers.map((t) => `<li class="${t.me ? 'is-me' : ''}"><span class="mono">${t.k}</span><b class="num">${t.r}</b></li>`).join('')}
      </ul>
      <p class="fair__note">Precios de referencia en el mercado colombiano. Escala logarítmica.</p>
    </div>
  </div>
</section>`;
}

/* ---------- Sí cumplimos ---------- */
function proofHTML(dia) {
  const ticket = (r) => `
      <figure class="recibo">
        <div class="recibo__top mono"><span>${r.d}</span><span>${r.item}</span><span class="recibo__ok"><svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg> Recibido</span></div>
        <blockquote>“${esc(r.q)}”</blockquote>
        <figcaption class="mono">Cliente Pulsman · WhatsApp</figcaption>
      </figure>`;
  return `
<section class="sec sec--noche proof" aria-labelledby="proof-t" id="cumplimos">
  <div class="wrap">
    <h2 id="proof-t" class="display proof__title">
      <span class="reveal-line"><span>Sí&nbsp;cumplimos.</span></span>
      <span class="reveal-line" style="--d:.12s"><span>Sí&nbsp;entregamos.</span></span>
      <span class="reveal-line" style="--d:.24s"><span>Sí&nbsp;somos <em>Pulsman.</em></span></span>
    </h2>
    <div class="proof__facts fade-up">
      <div><b class="num">2.500+</b><span>${dia ? 'clientes' : 'caballeros'} han confiado en nosotros</span></div>
      <div><b class="num">7+ años</b><span>construyendo confianza en Colombia</span></div>
      <div><b class="num">3–5 días</b><span>hábiles de entrega, según la ciudad</span></div>
      <div><b class="num">5+ años</b><span>con Servientrega y Coordinadora</span></div>
    </div>
  </div>
  <div class="recibos" role="region" aria-label="Mensajes de clientes al recibir su pedido" tabindex="0">
    <div class="recibos__row">${RECIBIDOS.map(ticket).join('')}</div>
  </div>
  <div class="wrap"><p class="proof__note">Mensajes reales de clientes, transcritos de las conversaciones que Pulsman publica. Sin nombres ni números de teléfono.</p></div>
</section>`;
}

/* ---------- Preguntas frecuentes ---------- */
function faqHTML() {
  return `
<section class="sec sec--noche-2" aria-labelledby="faq-t" id="faq">
  <div class="wrap faq">
    <div><h2 id="faq-t" class="display d-l fade-up">Preguntas frecuentes</h2></div>
    <div class="acc fade-up">
      ${FAQ.map(([q, a]) => `<details><summary>${esc(q)} ${ICON.plus}</summary><div class="acc__in"><p style="margin:0">${esc(a)}</p></div></details>`).join('')}
    </div>
  </div>
</section>`;
}

export function proofSections({ price, name, dia }) {
  return artistsHTML() + pricingHTML(price, name) + proofHTML(dia) + faqHTML();
}

export function initProof(root = document) {
  initRoster(root);
}
