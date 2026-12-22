/* =========================================================
   Cadena Dubai Ice con física, a partir de la FOTO real recortada.
   - La foto se corta en tramos a lo largo de su eje (tools/rig_cadena.py) y
     cada tramo se dibuja con la transformación rígida de su segmento:
     en reposo la imagen es idéntica a la foto; al moverse, los eslabones
     se desplazan como piezas sólidas.
   - Un resorte hacia la pose de la foto mantiene la forma: reacciona al
     cursor con inercia y vuelve a quedarse quieta.
   - Luz: overlay enmascarado al metal (aclara cerca del foco, oscurece lejos),
     sombra proyectada opuesta a la luz y destellos sobre el pavé real.
   ========================================================= */
import { RIG } from './rig-dubai.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInOut = (t) => t * t * (3 - 2 * t);

function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

export class ChainStage {
  constructor(canvas, host, { mode = 'noche', reduced = false } = {}) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.host = host || canvas;
    this.reduced = reduced;
    this.fine = matchMedia('(pointer: fine)').matches;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.active = mode === 'noche';
    this.visible = true;
    this.pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0, in: false };
    this.light = { x: 0, y: 0, tx: 0, ty: 0 };
    this.glints = [];
    this.chainCv = document.createElement('canvas');
    this.lightCv = document.createElement('canvas');
    this._loop = this._loop.bind(this);
    this.ready = loadImage(RIG.src).then((im) => {
      this.img = im;
      this._prepRig();
      this._bind();
      this.resize(true);
    });
  }

  /* ---------- Rig en coordenadas de la foto ---------- */
  _prepRig() {
    const N = RIG.nodes.map(([x, y]) => ({ x, y }));
    this.src = N;
    this.n = N.length;
    const hw = RIG.half;
    // normales en cada nodo = bisectriz de los segmentos vecinos
    const nrm = N.map((p, i) => {
      const a = N[Math.max(0, i - 1)], b = N[Math.min(this.n - 1, i + 1)];
      let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      return { x: -ty, y: tx };
    });
    // polígono de corte de cada tramo, en coordenadas de la foto
    this.quads = [];
    for (let i = 0; i < this.n - 1; i++) {
      const A = N[i], B = N[i + 1], na = nrm[i], nb = nrm[i + 1];
      // 0.8 px de solape a lo largo del eje para ocultar costuras finas
      let tx = B.x - A.x, ty = B.y - A.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const e = 0.8;
      const ext = i === 0 ? 60 : e, extB = i === this.n - 2 ? 60 : e;
      this.quads.push([
        { x: A.x - tx * ext + na.x * hw, y: A.y - ty * ext + na.y * hw },
        { x: B.x + tx * extB + nb.x * hw, y: B.y + ty * extB + nb.y * hw },
        { x: B.x + tx * extB - nb.x * hw, y: B.y + ty * extB - nb.y * hw },
        { x: A.x - tx * ext - na.x * hw, y: A.y - ty * ext - na.y * hw },
      ]);
    }
    this.restLen = [];
    for (let i = 0; i < this.n - 1; i++) this.restLen.push(Math.hypot(N[i + 1].x - N[i].x, N[i + 1].y - N[i].y));
    // piedras: segmento más cercano y coordenadas locales respecto a su centro
    this.stones = RIG.stones.map(([x, y]) => {
      let best = 0, bd = Infinity;
      for (let i = 0; i < this.n - 1; i++) {
        const mx = (N[i].x + N[i + 1].x) / 2, my = (N[i].y + N[i + 1].y) / 2;
        const d = (x - mx) ** 2 + (y - my) ** 2;
        if (d < bd) { bd = d; best = i; }
      }
      return { seg: best, x, y };
    });
    // orden de revelado: desde los extremos superiores hacia el fondo de la U
    this.order = [];
    for (let i = 0; i < this.n - 1; i++) this.order.push(Math.min(i, this.n - 2 - i));
    this.maxOrder = Math.max(...this.order);
  }

  _bind() {
    new ResizeObserver(() => this.resize()).observe(this.cv);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.start(); }).observe(this.cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.start(); });
    const move = (e) => {
      const r = this.cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
      const dt = Math.max(8, now - this.pointer.t);
      if (this.pointer.in) {
        this.pointer.vx = this.pointer.vx * 0.6 + ((x - this.pointer.x) / dt) * 16 * 0.4;
        this.pointer.vy = this.pointer.vy * 0.6 + ((y - this.pointer.y) / dt) * 16 * 0.4;
      }
      Object.assign(this.pointer, { x, y, t: now, in: true });
      if (this.fine) { this.light.tx = x; this.light.ty = y; }
      this.start();
    };
    this.host.addEventListener('pointermove', move, { passive: true });
    this.host.addEventListener('pointerdown', move, { passive: true });
    this.host.addEventListener('pointerleave', () => { this.pointer.in = false; this.pointer.vx = this.pointer.vy = 0; this._restLight(); });
  }

  resize(first = false) {
    const r = this.cv.getBoundingClientRect();
    if (!r.width || !r.height || !this.img) return;
    const changed = first || Math.abs(r.width - this.w) > 2 || Math.abs(r.height - this.h) > 2;
    this.w = r.width; this.h = r.height;
    for (const c of [this.cv, this.chainCv, this.lightCv]) { c.width = Math.round(this.w * this.dpr); c.height = Math.round(this.h * this.dpr); }
    if (!changed) return;
    this._layout();
    if (first && !this.reduced) this.intro(); else { this.introT = 0; this.render(true); }
    this.start();
  }

  _layout() {
    const { w, h } = this;
    const wide = w > 900;
    // la foto ocupa el alto del hero; la cadena sale por arriba como en la foto original
    const s = wide ? Math.min((h * 1.02) / RIG.h, (w * 0.5) / RIG.w) : Math.min((h * 0.98) / RIG.h, (w * 0.86) / RIG.w);
    const cx = wide ? w * 0.7 : w * 0.5;
    this.s = s;
    this.ox = cx - (RIG.w * s) / 2;
    this.oy = wide ? -h * 0.03 : -h * 0.04;
    this.rest = this.src.map((p) => ({ x: this.ox + p.x * s, y: this.oy + p.y * s }));
    this.x = Float32Array.from(this.rest, (p) => p.x);
    this.y = Float32Array.from(this.rest, (p) => p.y);
    this.px = Float32Array.from(this.x); this.py = Float32Array.from(this.y);
    this.pivot = { x: cx, y: this.oy };
    this._restLight();
    this.light.x = this.light.tx; this.light.y = this.light.ty;
  }

  _restLight() {
    if (!this.rest) return;
    this.light.tx = this.ox + RIG.w * this.s * 0.62;
    this.light.ty = this.h * 0.34;
  }

  /* ---------- Entrada ---------- */
  intro() {
    this.introT = performance.now();
    this.glints.length = 0;
    // la cadena arranca alzada: cae por su peso y se acomoda sin rebotar
    const lift = this.h * 0.16;
    for (let i = 0; i < this.n; i++) { this.y[i] = this.rest[i].y - lift * (0.4 + 0.6 * Math.sin((i / (this.n - 1)) * Math.PI)); this.py[i] = this.y[i]; }
    this.met = false;
    this.start();
  }
  _introK(now) { return this.introT ? clamp((now - this.introT) / 2300, 0, 1) : 1; }

  setMode(mode) {
    this.active = mode === 'noche';
    if (!this.active) { this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.clearRect(0, 0, this.cv.width, this.cv.height); return; }
    if (!this.img) return;
    this.reduced ? this.render(true) : this.intro();
  }

  /* ---------- Física ----------
     Para que se mueva como cadena y no como goma:
     - el empuje del cursor se reparte en una campana a lo largo de la cadena
       (un tramo entero responde, no un punto aislado);
     - las velocidades se transmiten a los vecinos (el impulso viaja eslabón a eslabón);
     - restricciones de largo y de doblez (i, i+2): los eslabones no se estiran
       ni se quiebran entre sí;
     - el retorno a la pose de la foto actúa sobre el desplazamiento suavizado. */
  _step(now) {
    const { n, x, y, px, py, rest } = this;
    const t = now / 1000;
    if (!this.vx) { this.vx = new Float32Array(n); this.vy = new Float32Array(n); this.dx = new Float32Array(n); this.dy = new Float32Array(n); this.bend = []; for (let i = 0; i < n - 2; i++) this.bend.push(Math.hypot(this.src[i + 2].x - this.src[i].x, this.src[i + 2].y - this.src[i].y)); }
    const { vx, vy, dx, dy } = this;
    // vaivén muy leve de toda la pieza (≈0,2°), como una joya colgada en vitrina
    const sway = this.reduced ? 0 : Math.sin(t * 0.55) * 0.0035;
    const cs = Math.cos(sway), sn = Math.sin(sway);
    const since = this.introT ? now - this.introT : 1e9;
    const settling = since < 2000;
    // en la entrada, primero cae libre (≈0,35 s) y luego el retorno entra de a poco
    const k = settling ? 0.03 * easeInOut(clamp((since - 350) / 1300, 0, 1)) + 0.004 : 0.022;
    const damp = settling ? 0.9 : 0.9;
    const G = 0.42 * Math.max(0.6, this.s * 1.3);

    // 1) velocidad heredada + retorno a la pose (desplazamiento suavizado)
    for (let i = 0; i < n; i++) {
      const rx = this.pivot.x + (rest[i].x - this.pivot.x) * cs - (rest[i].y - this.pivot.y) * sn;
      const ry = this.pivot.y + (rest[i].x - this.pivot.x) * sn + (rest[i].y - this.pivot.y) * cs;
      dx[i] = rx - x[i]; dy[i] = ry - y[i];
      vx[i] = (x[i] - px[i]) * damp; vy[i] = (y[i] - py[i]) * damp;
    }
    for (let i = 1; i < n - 1; i++) {
      let sx = 0, sy = 0, c = 0;
      for (let j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++) { sx += dx[j]; sy += dy[j]; c++; }
      vx[i] += (sx / c) * k; vy[i] += (sy / c) * k;
      // gravedad: si el tramo quedó por encima de su sitio, cae con peso (se atenúa al llegar)
      if (dy[i] > 0.5) vy[i] += G * Math.min(1, dy[i] / 24);
      // al pasarse hacia abajo, frena suave en vez de rebotar
      else if (dy[i] < 0 && vy[i] > 0) vy[i] *= 0.78;
    }

    // 2) empuje del cursor repartido en campana alrededor del eslabón más cercano
    const P = this.pointer;
    if (P.in && now - P.t < 120) {
      let jn = -1, dn = Infinity;
      for (let i = 1; i < n - 1; i++) { const d = (x[i] - P.x) ** 2 + (y[i] - P.y) ** 2; if (d < dn) { dn = d; jn = i; } }
      const R = 130 * this.s * 3.2, d = Math.sqrt(dn);
      if (d < R) {
        const amp = (1 - d / R) ** 2 * 0.05;
        const pvx = clamp(P.vx, -30, 30), pvy = clamp(P.vy, -30, 30) * 0.6;
        const sig = 7;
        for (let i = 1; i < n - 1; i++) {
          const w = Math.exp(-(((i - jn) / sig) ** 2));
          if (w < 0.02) continue;
          vx[i] += pvx * amp * w; vy[i] += pvy * amp * w;
        }
      }
    }

    // 3) el impulso viaja a los vecinos (quita ondulaciones de "goma")
    for (let pass = 0; pass < 2; pass++) {
      let lx = vx[0], ly = vy[0];
      for (let i = 1; i < n - 1; i++) {
        const cx = vx[i], cy = vy[i];
        vx[i] = cx * 0.5 + (lx + vx[i + 1]) * 0.25;
        vy[i] = cy * 0.5 + (ly + vy[i + 1]) * 0.25;
        lx = cx; ly = cy;
      }
    }

    // 4) integrar
    for (let i = 1; i < n - 1; i++) {
      let ux = vx[i], uy = vy[i];
      const sp = Math.hypot(ux, uy), mx = settling ? 10 : 4.5;
      if (sp > mx) { ux *= mx / sp; uy *= mx / sp; }
      px[i] = x[i]; py[i] = y[i];
      x[i] += ux; y[i] += uy;
    }
    px[0] = x[0] = rest[0].x; py[0] = y[0] = rest[0].y;
    px[n - 1] = x[n - 1] = rest[n - 1].x; py[n - 1] = y[n - 1] = rest[n - 1].y;

    // 5) restricciones: largo de cada eslabón y doblez entre eslabones alternos
    const fixed = (i) => i === 0 || i === n - 1;
    const solve = (i, j, L, stiff) => {
      const ex = x[j] - x[i], ey = y[j] - y[i], d = Math.hypot(ex, ey) || 1e-4, diff = ((d - L) / d) * stiff;
      const fi = fixed(i), fj = fixed(j);
      if (fi && fj) return;
      const wi = fi ? 0 : fj ? 1 : 0.5, wj = fj ? 0 : fi ? 1 : 0.5;
      x[i] += ex * diff * wi; y[i] += ey * diff * wi;
      x[j] -= ex * diff * wj; y[j] -= ey * diff * wj;
    };
    for (let it = 0; it < 8; it++) {
      for (let i = 0; i < n - 1; i++) solve(i, i + 1, this.restLen[i] * this.s, 1);
      for (let i = 0; i < n - 2; i++) solve(i, i + 2, this.bend[i] * this.s, 0.35);
    }

    let e = 0;
    for (let i = 1; i < n - 1; i++) e = Math.max(e, Math.abs(x[i] - px[i]) + Math.abs(y[i] - py[i]));
    return e;
  }

  /* ---------- Bucle ---------- */
  start() {
    if (!this.img || this.running || !this.active) return;
    if (this.reduced) { this.render(true); return; }
    this.running = true;
    requestAnimationFrame(this._loop);
  }

  _loop(now) {
    if (!this.visible || document.hidden || !this.active) { this.running = false; return; }
    const motion = this._step(now);
    this.light.x += (this.light.tx - this.light.x) * 0.08;
    this.light.y += (this.light.ty - this.light.y) * 0.08;
    const lightMoving = Math.abs(this.light.tx - this.light.x) + Math.abs(this.light.ty - this.light.y) > 0.3;
    this._spawn(now);
    for (const g of this.glints) g.life += 1 / 60 / g.dur;
    this.glints = this.glints.filter((g) => g.life < 1);
    const k = this._introK(now);
    const busy = k < 1 || motion > 0.02 || lightMoving || this.glints.length > 0 || this.pointer.in;
    this.render(busy || !this._drawnIdle);
    this._drawnIdle = !busy;
    requestAnimationFrame(this._loop);
  }

  _spawn(now) {
    const k = this._introK(now);
    // al encontrarse los dos frentes de luz, destellos en el fondo de la U
    if (!this.met && k > 0.72) {
      this.met = true;
      const mid = Math.floor((this.n - 1) / 2);
      const pool = this.stones.filter((st) => Math.abs(st.seg - mid) <= 3);
      for (let j = 0; j < 5 && pool.length; j++) this.glints.push({ st: pool[(Math.random() * pool.length) | 0], life: -j * 0.18, dur: 0.75, s: 1.1 });
    }
    if (k < 1 || this.glints.length >= 5) return;
    // destellos solo donde la luz toca el pavé
    const st = this.stones[(Math.random() * this.stones.length) | 0];
    const p = this._stonePos(st);
    const d = Math.hypot(p.x - this.light.x, p.y - this.light.y);
    const near = Math.max(0, 1 - d / (this.h * 0.2));
    if (Math.random() < near * near * 0.5) this.glints.push({ st, life: 0, dur: 0.5 + Math.random() * 0.35, s: 0.55 + near * 0.6 });
  }

  _segXform(i) {
    // transformación foto → pantalla del tramo i
    const A = this.src[i], B = this.src[i + 1];
    const ra = Math.atan2(B.y - A.y, B.x - A.x);
    const ca = Math.atan2(this.y[i + 1] - this.y[i], this.x[i + 1] - this.x[i]);
    const r = ca - ra, s = this.s;
    const cos = Math.cos(r) * s, sin = Math.sin(r) * s;
    const msx = (A.x + B.x) / 2, msy = (A.y + B.y) / 2;
    const mcx = (this.x[i] + this.x[i + 1]) / 2, mcy = (this.y[i] + this.y[i + 1]) / 2;
    return { a: cos, b: sin, c: -sin, d: cos, e: mcx - (cos * msx - sin * msy), f: mcy - (sin * msx + cos * msy) };
  }

  _stonePos(st) {
    const m = this._segXform(st.seg);
    return { x: m.a * st.x + m.c * st.y + m.e, y: m.b * st.x + m.d * st.y + m.f };
  }

  /* ---------- Render ---------- */
  render(force) {
    if (!force || !this.img || !this.active) return;
    const now = performance.now();
    const k = this.reduced ? 1 : this._introK(now);
    const { dpr, w, h } = this;
    const c = this.ctx, cc = this.chainCv.getContext('2d'), lc = this.lightCv.getContext('2d');

    // 1) cadena en su propio lienzo, tramo por tramo
    cc.setTransform(1, 0, 0, 1, 0, 0);
    cc.clearRect(0, 0, this.chainCv.width, this.chainCv.height);
    const front = k * 1.35 * (this.maxOrder + 3); // frente del revelado, en "orden"
    for (let i = 0; i < this.n - 1; i++) {
      const a = this.reduced ? 1 : clamp((front - this.order[i]) / 3, 0, 1);
      if (a <= 0) continue;
      const m = this._segXform(i);
      cc.setTransform(m.a * dpr, m.b * dpr, m.c * dpr, m.d * dpr, m.e * dpr, m.f * dpr);
      const q = this.quads[i];
      cc.beginPath(); cc.moveTo(q[0].x, q[0].y); cc.lineTo(q[1].x, q[1].y); cc.lineTo(q[2].x, q[2].y); cc.lineTo(q[3].x, q[3].y); cc.closePath();
      cc.save(); cc.clip();
      cc.globalAlpha = easeInOut(a);
      cc.drawImage(this.img, 0, 0);
      cc.restore();
    }

    // 2) escena: foco de vitrina
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const on = this.reduced ? 1 : easeOutExpo(clamp(k / 0.3, 0, 1));
    const lx = this.light.x, ly = this.light.y;
    const R = Math.max(w, h) * 0.6;
    const g = c.createRadialGradient(lx, ly, 0, lx, ly, R);
    g.addColorStop(0, `rgba(122,90,64,${0.42 * on})`);
    g.addColorStop(0.35, `rgba(70,50,36,${0.22 * on})`);
    g.addColorStop(1, 'rgba(11,9,7,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);

    // 3) sombra proyectada, opuesta a la luz
    const ccx = this.ox + RIG.w * this.s * 0.5, ccy = this.h * 0.55;
    let sx = ccx - lx, sy = ccy - ly; const sl = Math.hypot(sx, sy) || 1; sx /= sl; sy /= sl;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.shadowColor = `rgba(0,0,0,${0.7 * on})`;
    c.shadowBlur = 16 * dpr;
    c.shadowOffsetX = (sx * 12 + 4) * dpr;
    c.shadowOffsetY = (sy * 12 + 14) * dpr;
    c.drawImage(this.chainCv, 0, 0);
    c.restore();

    // 4) luz sobre el metal: overlay enmascarado a la cadena
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalCompositeOperation = 'source-over';
    lc.clearRect(0, 0, this.lightCv.width, this.lightCv.height);
    lc.drawImage(this.chainCv, 0, 0);
    lc.globalCompositeOperation = 'source-in';
    lc.setTransform(dpr, 0, 0, dpr, 0, 0);
    const LR = this.h * 0.55;
    const lg = lc.createRadialGradient(lx, ly, 0, lx, ly, LR);
    lg.addColorStop(0, 'rgba(255,238,220,.95)');
    lg.addColorStop(0.28, 'rgba(255,226,205,.35)');
    lg.addColorStop(0.55, 'rgba(0,0,0,0)');
    lg.addColorStop(1, 'rgba(0,0,0,.55)');
    lc.fillStyle = lg; lc.fillRect(0, 0, w, h);
    // frentes de luz de la entrada: recorren las dos hebras hasta el fondo
    if (k < 1) {
      const idx = clamp(Math.round((front / (this.maxOrder + 1)) * (this.n / 2)), 0, Math.floor(this.n / 2));
      for (const i of [idx, this.n - 1 - idx]) {
        const fx = this.x[i], fy = this.y[i];
        const fg = lc.createRadialGradient(fx, fy, 0, fx, fy, this.h * 0.12);
        fg.addColorStop(0, `rgba(255,250,240,${0.9 * (1 - k)})`); fg.addColorStop(1, 'rgba(255,250,240,0)');
        lc.fillStyle = fg; lc.fillRect(0, 0, w, h);
      }
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'overlay';
    c.globalAlpha = 0.9;
    c.drawImage(this.lightCv, 0, 0);
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = 0.22;
    c.drawImage(this.lightCv, 0, 0);
    c.restore();

    // 5) destellos sobre piedras reales
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const gl of this.glints) {
      if (gl.life < 0) continue;
      const p = this._stonePos(gl.st);
      const kk = Math.sin(Math.PI * gl.life);
      this._star(c, p.x, p.y, 15 * this.s * 3 * gl.s * kk, kk);
    }
    c.restore();
  }

  _star(c, x, y, s, k) {
    if (s < 1) return;
    const dpr = this.dpr;
    c.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr);
    const core = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.5);
    core.addColorStop(0, `rgba(255,255,255,${0.95 * k})`);
    core.addColorStop(0.35, `rgba(255,240,228,${0.35 * k})`);
    core.addColorStop(1, 'rgba(255,240,228,0)');
    c.fillStyle = core; c.beginPath(); c.arc(0, 0, s * 0.5, 0, TAU); c.fill();
    c.fillStyle = `rgba(255,252,246,${0.85 * k})`;
    for (let r = 0; r < 2; r++) {
      c.rotate(r ? Math.PI / 2 : Math.PI / 8);
      c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.05, s, 0); c.quadraticCurveTo(0, s * 0.05, -s, 0); c.fill();
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}
