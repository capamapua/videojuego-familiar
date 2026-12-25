"use strict";
/* Modelos 3D. Cada "Pieza" junta muchas formas en una sola malla para que vuele en el celular. */
const T = window.THREE, PI = Math.PI;
const lin = h => new T.Color(h).convertSRGBToLinear();
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
let _s = 20261224; const azar = (a = 1, b) => { _s = _s * 16807 % 2147483647; const r = _s / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

const texHalo = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.18, "rgba(255,255,255,.75)"); r.addColorStop(.45, "rgba(255,255,255,.2)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c);
})();
const texPapel = (() => { const c = document.createElement("canvas"); c.width = c.height = 16; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(2, 4, 12, 8); return new T.CanvasTexture(c); })();

const MAT = {
  mate: new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }),
  luz: new T.MeshBasicMaterial({ vertexColors: true }),
  oro: new T.MeshStandardMaterial({ color: lin("#ffc14a"), metalness: 1, roughness: .2 }),
  plata: new T.MeshStandardMaterial({ color: lin("#e9edf5"), metalness: 1, roughness: .18 }),
  cuero: new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .05 })
};

class Pieza {
  constructor() { this.b = {}; this.h = []; this.m = new T.Matrix4(); }
  en(o, fn) {
    const a = this.m.clone(), s = o.s || 1;
    this.m.multiply(new T.Matrix4().compose(V(o.x, o.y, o.z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), V(s, s, s)));
    fn(this); this.m.copy(a); return this;
  }
  add(geo, color, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (o.plano) { g.deleteAttribute("normal"); g.computeVertexNormals(); }
    const s = o.s || 1, M = this.m.clone().multiply(new T.Matrix4().compose(V(o.x, o.y, o.z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), V(s * (o.sx || 1), s * (o.sy || 1), s * (o.sz || 1))));
    const NM = new T.Matrix3().getNormalMatrix(M), k = this.b[o.m || "mate"] ||= { p: [], n: [], c: [] };
    const p = g.attributes.position, n = g.attributes.normal, v = V(), c = typeof color === "function" ? null : lin(color);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const q = c || color(v, i);
      v.applyMatrix4(M); k.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(NM).normalize(); k.n.push(v.x, v.y, v.z);
      k.c.push(q.r, q.g, q.b);
    }
    return this;
  }
  caja(c, w, h, d, o) { return this.add(new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), c, o); }
  cil(c, a, b, h, o = {}) { return this.add(new T.CylinderGeometry(a, b, h, o.n || 16).translate(0, h / 2, 0), c, o); }
  cono(c, r, h, o = {}) { return this.add(new T.ConeGeometry(r, h, o.n || 12).translate(0, h / 2, 0), c, o); }
  esf(c, r, o = {}) { return this.add(new T.SphereGeometry(r, o.n || 16, (o.n || 16) * .7 | 0), c, o); }
  roca(c, r, o = {}) { return this.add(new T.IcosahedronGeometry(r, o.d || 0), c, { plano: 1, ...o }); }
  aro(c, r, t, o = {}) { return this.add(new T.TorusGeometry(r, t, o.k || 8, o.n || 24, o.arco || PI * 2), c, o); }
  corona(c, r, t, o) { return NAV ? this.aro(c, r, t, o) : this; } // adorno de puerta, solo en Navidad
  techo(c, w, h, d, o) {
    const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]);
    return this.add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), c, { plano: 1, ...o });
  }
  halo(c, x, y, z) { const v = V(x, y, z).applyMatrix4(this.m); this.h.push([v, c]); return this; }
  foco(c, r, x, y, z) { this.esf(c, r, { x, y, z, m: "luz", n: 8 }); return this.halo(c, x, y, z); }
  malla(tam = 1.5) {
    const g = new T.Group();
    for (const k in this.b) {
      const q = this.b[k], e = new T.BufferGeometry();
      e.setAttribute("position", new T.Float32BufferAttribute(q.p, 3)); e.setAttribute("normal", new T.Float32BufferAttribute(q.n, 3)); e.setAttribute("color", new T.Float32BufferAttribute(q.c, 3));
      const m = new T.Mesh(e, MAT[k]); m.castShadow = m.receiveShadow = k !== "luz"; g.add(m);
    }
    if (this.h.length) g.add(puntos(this.h, tam));
    return g;
  }
}
const pz = fn => { const p = new Pieza(); fn(p); return p; };
function puntos(l, tam, op = .8) {
  const e = new T.BufferGeometry(), p = [], c = [];
  l.forEach(([v, h]) => { const q = lin(h); p.push(v.x, v.y, v.z); c.push(q.r, q.g, q.b); });
  e.setAttribute("position", new T.Float32BufferAttribute(p, 3)); e.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  const m = new T.Points(e, new T.PointsMaterial({ size: tam, map: texHalo, vertexColors: true, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  m.frustumCulled = false; return m;
}
const FIESTA = ["#ff5b5b", "#ffd35c", "#4fd6a7", "#5bb8ff", "#ff8fd0"];
function guirnalda(p, a, b, n = 12, caida = 1, cols = FIESTA) {
  for (let i = 0; i <= n; i++) {
    const t = i / n, v = V().lerpVectors(a, b, t); v.y -= Math.sin(t * PI) * caida;
    p.foco(cols[i % cols.length], .09, v.x, v.y, v.z);
    if (i < n) { const w = V().lerpVectors(a, b, (i + 1) / n); w.y -= Math.sin((i + 1) / n * PI) * caida; barra(p, "#3a2450", v, w, .018); }
  }
}
function barra(p, c, a, b, r = .05, o = {}) {
  const d = V().subVectors(b, a), h = d.length(), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  return p.add(new T.CylinderGeometry(o.r2 || r, r, h, o.n || 6).translate(0, h / 2, 0).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)), c, { x: a.x, y: a.y, z: a.z, ...o });
}

/* ---------- La calle: un pedazo por lugar; la vía, los andenes y las cebras empatan al juntarse ---------- */
const ATRAS = -9.5, FRENTE = 5.4, ANDEN = .12, NAV = JUEGO.tema === "navidad";
function losa(p, tipo, ANCHO) {
  const tramos = Math.round(ANCHO / 6.5), paso = ANCHO / tramos;
  const pal = { piedra: ["#b7adc4", "#aca2bb", "#c0b7cc", "#b1a7bf"], nieve: ["#f3f5ff", "#e4e9fb", "#fbfcff", "#d9e1f7"], arena: ["#ffe3a6", "#ffdb95", "#ffeabb", "#f7d28a"], pasto: ["#8fc274", "#84b869", "#9acb80", "#7bae62"] }[tipo].map(lin);
  const roca = { piedra: ["#8a5a4c", "#7a4b4f", "#6b4158", "#5c3860", "#4e3060"], nieve: ["#c9d2ee", "#7f7391", "#6c5f83", "#5b4c74", "#4d3e68"], arena: ["#eec27c", "#d89a69", "#b9775f", "#8f5a5d", "#6b445a"], pasto: ["#7a9a58", "#8a6a4c", "#7a5450", "#643f58", "#4e3060"] }[tipo].map(lin);
  const pos = [], col = [], tri = (q, ...t) => t.forEach(v => { pos.push(v.x, v.y, v.z); col.push(q); }), nx = Math.round(ANCHO), nz = 15, m = ANCHO / 2, L = FRENTE - ATRAS;
  const P = [...Array(nx + 1)].map((_, i) => [...Array(nz + 1)].map((_, j) => V(-m + i / nx * ANCHO + (i && i < nx ? azar(-.25, .25) : 0), 0, ATRAS + j / nz * L + (j && j < nz ? azar(-.25, .25) : 0))));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = P[i][j], b = P[i][j + 1], c = P[i + 1][j + 1], d = P[i + 1][j]; tri(pal[azar(4) | 0], a, b, c); tri(pal[azar(4) | 0], a, c, d); }
  const borde = [], une = (a, b, n) => { for (let i = 0; i < n; i++) borde.push(V().lerpVectors(a, b, i / n)); };
  une(V(m, 0, ATRAS), V(m, 0, FRENTE), 9); une(V(m, 0, FRENTE), V(-m, 0, FRENTE), tramos * 4); une(V(-m, 0, FRENTE), V(-m, 0, ATRAS), 9); une(V(-m, 0, ATRAS), V(m, 0, ATRAS), tramos * 4);
  const cen = V(0, 0, -2), R = [[0, 1], [-.6, 1], [-1.7, .93], [-3.3, .75], [-5.1, .5], [-7, .2], [-8, .02]].map(([y, k], ci) => borde.map(v => { const r = () => ci < 2 ? 0 : (azar() - .5) * 1.3 * k; return V(cen.x + v.x * k + r(), y + r() * .4, cen.z + (v.z - cen.z) * k + r()); }));
  for (let c = 0; c < R.length - 1; c++) borde.forEach((_, i) => { const j = (i + 1) % borde.length, q = c ? roca[Math.min(4, c - 1)] : pal[0]; tri(q, R[c][i], R[c][j], R[c + 1][j]); tri(q, R[c][i], R[c + 1][j], R[c + 1][i]); });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); p.add(g, (v, i) => col[i]);
  // calle, andenes y media cebra en cada orilla
  p.caja("#494463", ANCHO, .05, 3.6, { z: .6 }).caja("#d6cede", ANCHO, ANDEN, .9, { z: -1.65 }).caja("#d6cede", ANCHO, ANDEN, 3, { z: 3.9 }).caja("#f4eef8", ANCHO, ANDEN + .02, .14, { z: 2.44 }).caja("#f4eef8", ANCHO, ANDEN + .02, .14, { z: -1.24 });
  for (let i = 1; i < tramos * 3; i++) p.caja("#c4bacf", .04, ANDEN + .005, 2.8, { x: -m + i * ANCHO / (tramos * 3), z: 3.95 }); p.caja("#c4bacf", ANCHO, ANDEN + .005, .04, { z: 3.9 });
  for (let i = 1; i < tramos * 3 - 1; i++) p.caja("#ffe08a", .95, .06, .1, { x: -m + (i + .5) * ANCHO / (tramos * 3), z: .6 });
  [-1, 1].forEach(l => { for (let i = 0; i < 5; i++) p.caja("#fff", .85, .065, .38, { x: l * (m - .425), z: -.8 + i * .7 }); });
  // postes con guirnaldas: también se empatan
  const postes = [...Array(tramos)].map((_, i) => -m + paso * (i + .5)); postes.forEach(x => { p.cil("#2c2745", .05, .1, 3.7, { x, z: -1.75, n: 8 }).caja("#ffe4a3", .26, .36, .26, { x, z: -1.75, y: 3.7, m: "luz" }).cono("#2c2745", .26, .22, { x, z: -1.75, y: 4.06, n: 4, ry: PI / 4 }).halo("#ffd08a", x, 3.9, -1.7); });
  postes.slice(1).forEach((x, i) => guirnalda(p, V(postes[i], 3.6, -1.75), V(x, 3.6, -1.75), 14, .75)); [-1, 1].forEach(l => guirnalda(p, V(l * (m - paso / 2), 3.6, -1.75), V(l * m, 2.85, -1.75), 7, 0));
  for (let i = 0; i < ANCHO * 1.5; i++) p.foco(FIESTA[i % 5], .06, -m + (i + .5) / 1.5, .2, FRENTE - .12);
}

/* ---------- Las personas ---------- */
/* Pelo: un casquete con línea de pelo suave. Cada medida es qué tan abajo llega (0 = coronilla, 1.57 = orejas). */
const PEINADO = { corto: [.93, .86, 1.72, 1.36, 2.1, .415], canas: [.84, .84, 1.7, 1.52, 2.32, .43], ralo: [.76, .56, 1.66, 1.34, 2.05, .4], mujer: [.82, 1.02, 1.6, 1.62, 2.2, .42], nino: [1.1, 1.06, 1.62, 1.4, 2.12, .42], gorra: [1.02, 1.04, 1.2, 1.22, 1.4, .435], barba: null };
function parche(p, c, th0, th1, r, a = PI, n = 44, m = 10) { // pedazo de esfera entre dos líneas, sobre la cabeza
  const P = [], I = []; for (let i = 0; i <= n; i++) { const f = -a + i / n * a * 2, A = th0(f), B = th1(f); for (let k = 0; k <= m; k++) { const t = k / m, h = A + (B - A) * t, borde = Math.min(A > .01 ? t : 1, 1 - t, a < PI ? Math.min(i, n - i) / 6 : 1), q = .376 + (r - .376) * suave(0, .22, borde); P.push(Math.sin(h) * Math.sin(f) * q, 1.42 + Math.cos(h) * q, Math.sin(h) * Math.cos(f) * q); if (i < n && k < m) { const w = i * (m + 1) + k, z = w + m + 1; I.push(w, w + 1, z + 1, w, z + 1, z); } } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); p.add(g, c);
}
function casquete(p, c, tipo) { const [fr, si, pa, or, nu, r] = PEINADO[tipo], K = [[0, fr], [.72, si], [1.22, pa], [1.62, or], [2.15, nu], [PI, nu]]; parche(p, c, () => 0, f => { f = Math.abs(f); const k = K.findIndex((q, i) => i && f <= q[0] + 1e-6), [a, x] = K[k - 1], [b, y] = K[k]; return x + (y - x) * suave(0, 1, (f - a) / (b - a)); }, r); }
function mechon(p, c, a0, a1, h0, yf, o) { // a0→a1: hacia dónde cae; h0: dónde nace; yf: hasta dónde llega
  const R = .405, L1 = (1.62 - h0) * R, y1 = 1.42 + Math.cos(1.62) * R, L = L1 + y1 - yf, n = Math.round(o.vueltas * o.paso), P = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = t * L, a = a0 + (a1 - a0) * suave(0, .5, t), h = Math.min(1.62, h0 + q / R), cae = Math.max(0, q - L1), w = t * o.vueltas * PI * 2 + (o.f || 0), k = o.radio * suave(0, .12, t);
    const g = R + Math.min(cae, .3) * o.vuelo + Math.cos(w) * k, d = Math.sin(w) * k;
    P.push(V(Math.sin(h) * Math.sin(a) * g + Math.cos(a) * d, 1.42 + Math.cos(h) * g - cae, Math.sin(h) * Math.cos(a) * g - Math.sin(a) * d));
  }
  const curva = new T.CatmullRomCurve3(P); p.add(new T.TubeGeometry(curva, n, o.grueso, o.lados || 5), c).esf(typeof c === "function" ? () => c(P[n]) : c, o.grueso * 1.04, { x: P[n].x, y: P[n].y, z: P[n].z, n: 6 });
}
function mata(p, c, alto, frente) { // mechones peinados de la frente hacia atrás
  for (let k = 0; k < 15; k++) {
    const u = k / 14 * 2 - 1, P = [], fin = -1.25 + (k * 5 % 4) * .06, ini = frente + [.05, -.05, .1, 0][k % 4] - Math.abs(u) * .06;
    for (let i = 0; i <= 10; i++) { const t = i / 10, a = ini + (fin - ini) * t, q = u * .78 + .16 * (1 - t) + Math.sin(t * 6 + k * 1.9) * .05, g = .388 + alto * (.062 * Math.exp(-(((t - .2) / .2) ** 2)) + .022 * Math.sin(Math.min(1, t * 1.15) * PI)); P.push(V(Math.cos(a) * Math.sin(q) * g, 1.42 + Math.cos(a) * Math.cos(q) * g, Math.sin(a) * g)); }
    const cc = tono(c, [1, .9, 1.06, .95][k * 3 % 4]); p.add(new T.TubeGeometry(new T.CatmullRomCurve3(P), 14, .056, 7), cc); [P[0], P[10]].forEach(q => p.esf(cc, .057, { x: q.x, y: q.y, z: q.z, n: 8 }));
  }
}
const tono = (c, k) => "#" + new T.Color(c).multiplyScalar(k).getHexString(), mezcla = (a, b, t) => "#" + new T.Color(a).lerp(new T.Color(b), t).getHexString();

/* Muñequitos de madera. Por defecto llevan pantalón y zapatos; "vestido" y "falda" son para quienes los usan. */
function muneco(p, o) {
  const piel = o.piel || "#e8b088", s = o.s || 1, ch = o.chaqueta, pelo = o.pelo, largo = !!(o.vestido || o.falda), pant = o.pantalon || tono(o.ropa, .6);
  const rad = y => o.vestido ? .45 - .155 * (y - .1) / .93 : .362 - .07 * (y - .46) / .57, inc = o.vestido ? -.165 : -.122, base = o.vestido ? .1 : .46;
  const en = (a, y, f, sale = .008) => { const r = rad(y) + sale; p.en({ x: Math.sin(a) * r, y, z: Math.cos(a) * r, ry: a, rx: inc }, f); }, sobre = (a, y, sale = .01) => { const r = rad(y) + sale; return V(Math.sin(a) * r, y, Math.cos(a) * r); };
  const tela = (c, y0, y1, a0, a1, sale = .006, R = rad) => p.add(new T.CylinderGeometry(R(y1) + sale, R(y0) + sale, y1 - y0, Math.max(4, Math.ceil((a1 - a0) * 6)), 3, true, a0, a1 - a0).translate(0, (y0 + y1) / 2, 0), c), linea = (c, a0, y0, a1, y1, r = .008) => { const A = sobre(a0, y0), M = sobre((a0 + a1) / 2, (y0 + y1) / 2), B = sobre(a1, y1); barra(p, c, A, M, r, { n: 5 }); barra(p, c, M, B, r, { n: 5 }); };
  p.en({ x: o.x, y: o.y, z: o.z, ry: o.ry, s }, () => {
    const M0 = p.m.clone(), an = o.ancho || 1, al = o.alto || 1, talla = (x, y, z, sube) => { p.m.copy(M0); if (an !== 1 || al !== 1) p.m.multiply(new T.Matrix4().makeScale(x, y, z).setPosition(0, sube, 0)); }; talla(an, al, an, 0); // alto y ancho cambian el cuerpo, no la cabeza
    /* piernas y zapatos */
    const zap = o.zapatos || "#3a2b38"; [-1, 1].forEach(l => {
      p.esf(zap, .145, { x: l * .165, y: .075, z: .06, sy: .62, sz: 1.4, n: 14 }).add(new T.CylinderGeometry(.143, .143, .04, 18), o.suela || "#f4ece4", { x: l * .165, y: .022, z: .06, sz: 1.42 });
      if (!largo) { if (o.short) p.cil(piel, .115, .1, .24, { x: l * .165, y: .1 }).cil(pant, .172, .168, .22, { x: l * .165, y: .3 }); else p.cil(pant, .172, .142, .4, { x: l * .165, y: .1 }).cil(tono(pant, .86), .15, .15, .045, { x: l * .165, y: .1 }); }
      else p.cil(piel, .1, .09, .12, { x: l * .165, y: .1 });
    });
    if (o.falda) p.cil(o.falda, .345, .455, .47, { y: .13, n: 32 }); else if (!largo) p.cil(pant, .336, .318, .14, { y: .4, n: 28 }).esf(pant, .318, { y: .42, sy: .42, n: 18 });
    /* torso */
    p.cil(o.ropa, .292, rad(base), 1.03 - base, { y: base, n: 32 }).esf(o.ropa, .292, { y: 1.02, sy: .62, n: 20 });
    if (o.flores) for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .19 + (i * 7 % 26) / 26 * .36, r = .455 - .11 * (y - .13) / .47 + .006; p.en({ x: Math.sin(a) * r, y, z: Math.cos(a) * r, ry: a, rx: -.23 }, () => { const c = ["#f2a68f", "#f7d9b0", "#d9708a", "#8fb3c9"][i % 4]; for (let q = 0; q < 5; q++) p.esf(c, .024, { x: Math.cos(q * 1.257) * .03, y: Math.sin(q * 1.257) * .03, sz: .4, n: 6 }); p.esf("#ffe9a8", .015, { z: .01, n: 5 }); }); }
    if (o.interior) { tela(o.interior, base, 1.02, -.3, .3); if (o.trama) { [.56, .68, .8, .92].forEach(y => tela(o.trama, y, y + .014, -.3, .3, .009)); [-.2, 0, .2].forEach(a => linea(o.trama, a, base, a, 1.01, .006)); } [-1, 1].forEach(l => linea(tono(o.ropa, .8), l * .31, base, l * .31, 1.0, .012)); }
    if (o.cuadros) { [.53, .67, .81, .95].forEach(y => tela(o.cuadros, y, y + .05, 0, PI * 2, .005)); for (let i = 0; i < 8; i++) linea(o.cuadros, i / 8 * PI * 2, base, i / 8 * PI * 2, 1.01, .017); linea(tono(o.ropa, .6), 0, base, 0, 1.0, .007); }
    if (o.ramas) for (let i = 0; i < 26; i++) en(i * 2.4, .16 + (i * 7 % 26) / 26 * .78, () => p.esf(o.ramas, .07, { sx: .4, sy: 1.25, sz: .18, rz: (i % 3 - 1) * .8, n: 8 }));
    if (o.manchas) for (let i = 0; i < 16; i++) en(i * 2.4, .52 + (i * 7 % 16) / 16 * .44, () => p.esf(o.manchas, .05, { sz: .25, sy: .8, n: 8 }));
    if (o.bolsillos) [-1, 1].forEach(l => en(l * .62, .74, () => p.caja(o.bolsillos, .12, .12, .012).caja(tono(o.bolsillos, .85), .12, .03, .018, { y: .1 })));
    if (o.botones) { linea(tono(o.ropa, .8), 0, base, 0, .98, .01); [.55, .67, .79, .91].forEach(y => en(0, y, () => p.esf("#f3ead8", .016, { z: .006, n: 6 }))); }
    if (o.polo) { tela(tono(o.ropa, .84), .8, 1.0, -.08, .08); [.84, .91].forEach(y => en(0, y, () => p.esf("#fff", .012, { z: .006, n: 6 }))); en(.5, .84, () => p.esf("#fff", .02, { sy: 1.4, sz: .4, n: 6 })); }
    if (o.cuello && !ch) [-1, 1].forEach(l => p.en({ x: l * .125, y: 1.0, z: .285, ry: l * .42, rx: -.45, rz: l * -.32 }, () => p.caja(o.cuello, .19, .115, .035, { y: -.075 })));
    if (o.bordado) { // vestido blanco con cuello en V bordado y rayitas doradas
      for (let i = 0; i < 9; i++) { const y = .69 + i * .038, w = .03 + i * .052; tela(piel, y, y + .039, -w, w, .004); } p.esf(piel, .235, { y: 1.045, z: .075, sy: .5, n: 16 }); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + .15; linea("#d8b274", a, .98, a + .5, .16, .006); }
      [-1, 1].forEach(l => { for (let i = ch ? 4 : 0; i < 6; i++) { const t = i / 5; en(l * (.5 - .46 * t), 1.0 - .33 * t, () => p.caja("#f6fff9", .1, .085, .014, { y: -.04, rz: l * -.38 }).caja(o.bordado, .078, .066, .02, { y: -.03, rz: l * -.38 }).esf("#eafff2", .017, { y: .004, z: .012, n: 6 }), .012); } }); tela(o.bordado, .1, .15, 0, PI * 2, .006); tela("#f6fff9", .15, .165, 0, PI * 2, .006);
    }
    /* brazos */
    const mang = ch || o.abrigo || o.mangas || o.ropa, corta = o.corta && !ch && !o.abrigo; [-1, 1].forEach(l => {
      const A = V(l * .285, .945, 0), B = V(l * .475, .53, .09), C = A.clone().lerp(B, .5); if (corta) barra(p, piel, A, B, .068, { r2: .062, n: 12 }); p.esf(mang, .112, { x: A.x, y: A.y, z: 0, n: 14 }); barra(p, mang, A, corta ? C : B, corta ? .125 : .092, { r2: .11, n: 14 }); if (o.bordado && !ch) { const D = C.clone().lerp(B, .13); barra(p, o.bordado, C, D, .13, { n: 14 }); }
      p.esf(piel, .088, { x: l * .487, y: .5, z: .1, n: 12 }); if (o.reloj && l > 0) barra(p, "#1b1b22", V(.462, .56, .083), V(.472, .535, .088), .076, { n: 14 });
    });
    if (ch) { // chaqueta abierta: se ve el forro de rayas
      const R = y => .405 - .08 * (y - .42) / .6; p.esf(ch, .318, { y: 1.02, sy: .6, n: 20 }); tela(ch, .42, 1.04, .34, PI * 2 - .34, 0, R); [-1, 1].forEach(l => {
        const a = l > 0 ? .17 : -.34; tela("#fff6e2", .43, 1.02, a, a + .17, .002, R); for (let i = 0; i < 4; i++) { const q = a + .02 + i * .043; barra(p, "#6f5a3e", V(Math.sin(q) * (R(.43) + .004), .43, Math.cos(q) * (R(.43) + .004)), V(Math.sin(q) * (R(1.02) + .004), 1.02, Math.cos(q) * (R(1.02) + .004)), .006, { n: 5 }); }
        p.en({ x: l * .16, y: .78, z: .33, ry: l * .42, rx: -.14, rz: l * -.26 }, () => p.caja(tono(ch, .86), .1, .26, .03)); p.en({ x: l * .285, y: .55, z: .3, ry: l * .75, rx: -.13 }, () => p.caja(tono(ch, .78), .11, .025, .02));
      }); tela(tono(ch, .84), .42, .47, .34, PI * 2 - .34, .004, R);
    }
    if (o.abrigo && !ch) { // abrigo largo, abierto
      const c = o.abrigo, os = tono(c, .8), y0 = .2, K = largo ? [.482, .15] : [.418, .088], R = y => K[0] - K[1] * (y - y0) / .84, A = .23, B = PI * 2 - A, pon = (a, y, f, sale = .01) => { const r = R(y) + sale; p.en({ x: Math.sin(a) * r, y, z: Math.cos(a) * r, ry: a, rx: -Math.atan(K[1] / .84) }, f); };
      p.esf(c, .328, { y: 1.02, sy: .6, n: 20 }); tela(c, y0, 1.04, A, B, 0, R); tela(os, y0, y0 + .025, A, B, .004, R);
      const g = new T.CylinderGeometry(R(1.04) - .006, R(y0) - .006, 1.04 - y0, 30, 1, true, A, B - A).translate(0, (1.04 + y0) / 2, 0).scale(-1, 1, 1); g.attributes.normal.array.forEach((v, i, n) => n[i] = -v); p.add(g, tono(c, .62));
      [-1, 1].forEach(l => {
        const e = y => V(Math.sin(A) * l * (R(y) + .002), y, Math.cos(A) * (R(y) + .002)); barra(p, os, e(y0), e(1.0), .016, { n: 6 });
        pon(l * .37, .68, () => p.caja(tono(c, 1.14), .12, .3, .03, { rz: l * -.16 }), .012); p.en({ x: l * .15, y: 1.0, z: .295, ry: l * .45, rx: -.4, rz: l * -.36 }, () => p.caja(tono(c, .92), .21, .125, .04, { y: -.07 }));
        pon(l * .78, .47, () => p.caja(os, .16, .045, .02)); const a = V(l * .458, .575, .078), b = V(l * .472, .54, .088); barra(p, os, a, b, .113, { n: 14 });
      });
      [.36, .49, .62].forEach(y => pon(.36, y, () => p.esf(o.botonAbrigo || "#3a2a26", .022, { sz: .5, n: 8 })));
    }
    if (o.chal && !ch) { // pashmina de flores sobre los hombros
      const R = y => .475 - .135 * (y - .4) / .64, a0 = .3, a1 = PI * 2 - .62, hue = y => mezcla(o.chal[1], o.chal[0], suave(.5, .85, y)); p.add(new T.CylinderGeometry(R(1.04), R(.4), .64, 40, 8, true, a0, a1 - a0).translate(0, .72, 0), v => lin(hue(v.y))); p.esf(o.chal[0], .345, { y: 1.02, sy: .5, z: -.02, n: 20 });
      for (let i = 0; i < 24; i++) { const a = a0 + .12 + (i * .618 % 1) * (a1 - a0 - .24), y = .48 + (i * 7 % 24) / 24 * .48, r = R(y) + .006, c = y > .72 ? "#4d4a63" : i % 2 ? "#e0525c" : "#5b2c42"; p.en({ x: Math.sin(a) * r, y, z: Math.cos(a) * r, ry: a, rx: -.2 }, () => { for (let q = 0; q < 5; q++) p.esf(c, .034, { x: Math.cos(q * 1.257) * .038, y: Math.sin(q * 1.257) * .038, sz: .22, n: 6 }); }); }
      for (let i = 0; i < 46; i++) { const a = a0 + (i + .5) / 46 * (a1 - a0), r = R(.4); p.cil(o.chal[1], .007, .007, .07, { x: Math.sin(a) * r, y: .335, z: Math.cos(a) * r, n: 4 }); }
      [-1, 1].forEach(l => { barra(p, l > 0 ? o.chal[0] : mezcla(o.chal[0], o.chal[1], .5), V(l * .3, .97, 0), V(l * .47, .6, .09), .118, { r2: .12, n: 14 }); p.esf(o.chal[0], .12, { x: l * .3, y: .96, n: 14 }); });
    }
    if (o.bolso && !ch) { linea(o.bolso, -.62, .99, .75, .53, .017); linea(o.bolso, -.62, .99, -2.3, .6, .017); p.en({ x: .31, y: .38, z: .25, ry: .85 }, () => p.caja(tono(o.bolso, .7), .22, .17, .08).caja(o.bolso, .22, .07, .09, { y: .11 })); }
    if (o.collar) { const [c, n] = o.collar === "plata" ? ["#fff", 15] : ["#ffd35c", 17]; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.7; en(a, .985 - .085 * Math.cos(a * 1.75), () => o.collar === "plata" ? p.aro(c, .021, .009, { rz: i, ry: i % 2 ? .9 : 0, k: 5, n: 8, m: "plata" }) : p.esf(c, i % 4 === 2 ? .021 : .01, { n: 6, m: "oro" }), .02); } }
    /* cabeza */
    talla(1 - (1 - an) * .4, 1, 1 - (1 - an) * .25, 1.03 * (al - 1));
    p.esf(piel, .38, { y: 1.42, n: 28 }); [-1, 1].forEach(l => p.esf(piel, .078, { x: l * .378, y: 1.4, z: -.01, sx: .55, sy: 1.15, n: 12 }).esf(tono(piel, .86), .042, { x: l * .405, y: 1.4, z: .012, sx: .4, sy: 1.15, n: 8 }));
    const estilo = o.peinado || (o.largo || o.ondas || o.crespo || o.melena || o.recogido || o.mono ? "mujer" : "corto"), punta = o.puntas || pelo;
    if (pelo) casquete(p, pelo, estilo);
    if (o.lados) [-1, 1].forEach(l => p.esf(o.lados, .1, { x: l * .345, y: 1.47, z: .02, sx: .55, sy: 1.25, sz: 1.5, n: 12 }));
    if (o.largo || o.melena) { const n = 13, yb = o.melena ? 1.0 : .74, a0 = o.melena ? 1.12 : 1.2; for (let i = 0; i < n; i++) { const a = a0 + i / (n - 1) * (PI * 2 - a0 * 2), sup = 1.6, h = (sup - yb) / 2, d = i % 2 ? .02 : 0; p.esf(i % 3 === 1 ? tono(pelo, o.melena ? 1.12 : 1.35) : pelo, .115, { x: Math.sin(a) * (.35 + d), y: yb + h + d, z: Math.cos(a) * (.33 + d) - .02, sy: h / .115, n: 12 }); } }
    if (o.ondas) for (let i = 0; i < 17; i++) { // ondas largas, más claras en las puntas
      const u = i / 16, a = 1.12 + u * (PI * 2 - 2.24), lado = Math.abs(u - .5) * 2, A = lin(i % 3 === 1 ? mezcla(pelo, punta, .22) : pelo), B = lin(punta);
      mechon(p, v => A.clone().lerp(B, suave(1.25, .8, v.y) * .85), a - Math.sign(.5 - u) * lado * .75, a, .32 + (1 - lado) * .5, .8 + (i % 3) * .055, { vueltas: 2.6, paso: 9, radio: .034, grueso: .078, vuelo: .12, f: i * 1.9, lados: 7 });
    }
    if (o.crespo) for (let i = 0; i < 58; i++) { // rizos en resorte, uno por uno
      const capa = i % 3, u = ((i / 3 | 0) + capa / 3 + .15) / 19.6, a = .98 + u * (PI * 2 - 1.96), lado = Math.abs(u - .5) * 2, c = [pelo, punta, mezcla(pelo, punta, .5), mezcla(pelo, punta, .25)][i * 7 % 4];
      mechon(p, c, a - Math.sign(.5 - u) * lado * lado * .85, a, [.16, .5, .95][capa], [1.2, 1.06, .95][capa] + (i * 5 % 7) * .012, { vueltas: [6.4, 5.4, 4.2][capa], paso: 7, radio: .044 + (i % 4) * .004, grueso: .03, vuelo: [.5, .32, .16][capa], f: i * 2.3 });
    }
    if (o.recogido) { p.aro(tono(pelo, .7), .085, .03, { y: 1.42, z: -.41, n: 12 }); for (let i = 0; i < 4; i++) p.esf(pelo, .115 - i * .012, { x: -.02 - i * .045, y: 1.36 - i * .13, z: -.46 + i * .015, n: 10 }); }
    if (o.mata) mata(p, pelo, o.mata, o.frente || .8);
    if (o.copete) [[-.2, .19, .1], [-.06, .25, .12], [.1, .25, .12], [.22, .16, .1], [0, .1, .13], [-.16, .02, .12], [.16, .02, .12]].forEach(([x, z, r]) => p.esf(pelo, r, { x, y: 1.77 + (z < .15 ? .03 : -.01), z, sy: .72, n: 12 }));
    const cej = o.cejas || (pelo ? tono(pelo, .75) : "#3a2a26"); [-1, 1].forEach(l => p.esf("#2a1630", .045, { x: l * .135, y: 1.42, z: .355, n: 10 }).esf("#fff", .013, { x: l * .135 + .014, y: 1.437, z: .396, n: 6 }).esf("#f58a86", .062, { x: l * .225, y: 1.31, z: .3, sz: .3, n: 10 }).esf(cej, .052, { x: l * .14, y: 1.53, z: .338, sx: 1.15, sy: .26, sz: .5, rz: l * -.14, n: 10 }));
    p.esf(tono(piel, .93), .038, { y: 1.372, z: .378, sy: .9, n: 10 });
    if (o.barba) { const cb = o.barba === 1 ? pelo : o.barba, g = o.barba === 1 ? .4 : .386; parche(p, cb, f => { f = Math.abs(f); return f < .3 ? 2.06 : f < .75 ? 2.06 - .3 * suave(.3, .75, f) : 1.76 - .36 * suave(.75, 1.4, f); }, f => 2.62, g, 1.45, 30, 8); const bg = o.bigote || cb; if (o.bigote) p.esf(bg, .062, { y: 1.186, z: .318, sx: 1.05, sy: .62, sz: .4, rx: .5, n: 10 }); [-1, 1].forEach(l => p.esf(bg, .055, { x: l * .04, y: 1.339, z: .366, sx: .95, sy: .24, sz: .35, rz: l * -.16, n: 10 })); }
    p.aro("#a5392f", .08, .015, { y: 1.315, z: .366, arco: PI, rz: PI, rx: .08, n: 14 }); if (o.risa) p.add(new T.CircleGeometry(.07, 16, PI, PI), "#fff7ee", { y: 1.312, z: .369, rx: .08 });
    const lente = (y, z, rx, llenos, c, rect) => p.en({ y, z, rx }, () => { [-1, 1].forEach(l => { const x = l * .14; if (rect) { [[0, .062, .19, .02], [0, -.062, .19, .014]].forEach(([, q, w, h]) => p.caja(c, w, h, .022, { x, y: q - h / 2 })); [-1, 1].forEach(e => p.caja(c, .016, .13, .022, { x: x + e * .09, y: -.065 })); } else if (llenos) p.esf(c, .1, { x, sy: .82, sz: .3, n: 14 }); else p.aro(c, .1, .015, { x, n: 24 }); }); p.caja(c, .09, .018, .02, { y: rect ? .03 : 0 }); [-1, 1].forEach(l => p.caja(c, .018, .02, .32, { x: l * .255, y: .01, z: -.14, ry: l * .3 })); });
    if (o.lentes) lente(1.425, .392, 0, 0, o.lentes, o.rect); if (o.sol) lente(1.43, .385, 0, 1, "#2a1c26"); if (o.diadema) lente(o.ondas ? 1.85 : 1.79, o.ondas ? .235 : .2, -.75, 1, "#1c1620");
    if (o.aretes) [-1, 1].forEach(l => p.aro("#ffcf4d", .062, .018, { x: l * .425, y: 1.255, z: .05, ry: PI / 2 - l * .7, n: 16, m: "oro" })); if (o.aretes === 2) [-1, 1].forEach(l => p.aro("#fff", .064, .0195, { x: l * .425, y: 1.255, z: .05, ry: PI / 2 - l * .7, n: 8, arco: PI, m: "plata" }));
    if (o.banda) p.aro(o.banda, .478, .03, { y: 1.41, z: .06, rx: -.16, arco: PI, n: 30 });
    if (o.gorra) { casquete(p, o.gorra, "gorra"); p.esf(o.gorra, .27, { y: 1.625, z: .4, sy: .1, sz: .95, rx: .16, n: 20 }).esf(o.gorra, .03, { y: 1.86, n: 8 }).caja("#ffffff", .1, .06, .02, { y: 1.71, z: .328, rx: -.75 }).caja("#d8283c", .05, .06, .024, { x: .025, y: 1.71, z: .328, rx: -.75 }); }
    if (o.gorro) p.esf(o.gorro, .42, { y: 1.55, z: -.03, sy: .92, n: 20 }).aro("#ffffff", .37, .075, { y: 1.6, z: -.02, rx: PI / 2 - .12 }).esf("#fff", .13, { y: 2.02, z: -.03 });
    if (o.bufanda) { const [b, ...franjas] = [].concat(o.bufanda); p.aro(b, .27, .1, { y: 1.07, rx: PI / 2 }).caja(b, .16, .42, .07, { x: .14, y: .62, z: .36, rx: -.1 }); franjas.forEach((c, i) => p.caja(c, .165, .09, .075, { x: .14, y: .82 - i * .15, z: .345 + i * .018, rx: -.1 })); }
  });
  return p;
}
/* Mascotas: perro de color ("manchado") o negro de patas blancas ("negro"). Miran hacia +z. */
function perro(p, tipo, o = {}) {
  const J = tipo === "negro", c = J ? "#2f2c33" : o.color || "#d98f45", lomo = J ? "#3b373f" : "#2a2326", pata = J ? "#2f2c33" : "#fff8ee", hoc = J ? "#29262d" : "#fff8ee";
  p.en(o, () => {
    p.esf(c, .3, { y: .5, z: -.12, sz: 1.55, sy: .92, n: 18 }).esf(lomo, .285, { y: .585, z: -.2, sz: 1.35, sy: .8, n: 16 }).esf(J ? "#2f2c33" : "#fff8ee", .24, { y: .46, z: .2, sy: 1.05, n: 14 });
    if (J) for (let i = 0; i < 12; i++) p.roca("#45414a", .085, { x: Math.sin(i * 2.4) * .2, y: .7 - Math.abs(Math.sin(i * 2.4)) * .12, z: -.45 + i * .055, d: 1 });
    [[-.16, .2], [.16, .2], [-.16, -.42], [.16, -.42]].forEach(([x, z]) => p.cil(pata, .065, .075, .36, { x, z, y: .04, n: 10 }).esf("#fff8ee", .088, { x, y: .06, z: z + .04, sy: .7, sz: 1.25, n: 10 }));
    p.en({ y: .92, z: .34 }, () => {
      p.esf(c, .25, { n: 18, sy: .95 }).esf(hoc, .14, { y: -.07, z: .22, sz: J ? 1.75 : 1.4, sy: .8, n: 14 }).esf("#17131a", .055, { y: -.02, z: J ? .46 : .42, sx: 1.25, n: 10 });
      if (!J) p.esf("#fff8ee", .06, { y: .1, z: .205, sy: 2, sx: .55, sz: .5, n: 10 });
      [-1, 1].forEach(l => p.esf(J ? "#221f26" : "#b9702f", .13, { x: l * .24, y: -.02, z: -.03, sy: 1.5, sx: .45, rz: l * .28, n: 12 }).esf(J ? "#f0e6da" : "#2a1630", .036, { x: l * .1, y: .06, z: .212, n: 8 }).esf("#1a1218", J ? .022 : .001, { x: l * .1, y: .06, z: .24, n: 6 }));
      p.esf("#ff8fa0", .05, { y: -.15, z: .32, sy: .5, sz: 1.3, n: 8 });
    });
    p.aro(J ? "#ff6fae" : "#e8404a", .185, .038, { y: .74, z: .22, rx: 1.15, n: 18 }).esf("#ffcf4d", .04, { y: .63, z: .4, m: "oro", n: 8 });
    barra(p, J ? "#2f2c33" : lomo, V(0, .62, -.52), V(.05, .95, -.74), .045, { r2: .03 }); p.esf("#fff8ee", .045, { x: .055, y: .97, z: -.75, n: 8 });
  });
  return p;
}
/* Gatos: orejas en punta. */
function gato(p, negro, o = {}) {
  const c = negro ? "#37333c" : "#e0964a", r = negro ? "#4a4550" : "#b96b28", ojo = negro ? "#ffd84a" : "#7fd06a";
  p.en(o, () => {
    p.esf(c, .27, { y: .46, z: -.1, sz: 1.4, n: 16 }); [[-.13, .16], [.13, .16], [-.13, -.36], [.13, -.36]].forEach(([x, z]) => p.cil(c, .055, .06, .32, { x, z, y: .02, n: 8 })); barra(p, c, V(0, .55, -.42), V(.22, 1.15, -.6), .05, { r2: .04 });
    p.en({ y: .9, z: .22 }, () => {
      p.esf(c, .27, { n: 18, sx: 1.08, sy: .92 }); [-1, 1].forEach(l => { p.cono(c, .13, .27, { x: l * .17, y: .15, rz: l * -.24, n: 4 }).cono("#ff9fb0", .07, .16, { x: l * .17, y: .17, z: .055, rz: l * -.24, n: 4 }); p.esf(ojo, .062, { x: l * .105, y: .04, z: .225, sz: .5, n: 12 }).esf("#17131a", .03, { x: l * .105, y: .04, z: .25, sx: .5, sy: 1.5, n: 8 }); [-.02, .035].forEach(d => barra(p, "#fff", V(l * .08, -.07, .27), V(l * .36, -.08 + d * 2, .2), .008, { n: 4 })); });
      p.esf("#fff3e6", .09, { y: -.09, z: .21, sy: .75, n: 12 }).esf("#ff7f98", .032, { y: -.045, z: .29, n: 8 }); [-.09, 0, .09].forEach(x => p.caja(r, .03, .12, .03, { x, y: .14, z: .2 - Math.abs(x) * .4, rx: -.6 }));
    });
  });
  return p;
}
function cama(p) {
  p.caja("#c98b56", 2.1, .25, 1.4, { y: .15 }).caja("#c98b56", .12, 1.2, 1.5, { x: -1.05 }).caja("#c98b56", .12, .75, 1.5, { x: 1.05 }).caja("#fff", 1.95, .28, 1.3, { y: .4 }).caja("#4f6fd8", 1.35, .34, 1.4, { x: .32, y: .42 }).caja("#fff", .2, .36, 1.42, { x: -.3, y: .42 }).esf("#fff", .42, { x: -.68, y: .8, sx: .7, sy: .4, sz: 1.2 });
  [[.3, .5], [.7, -.3], [.1, -.4], [.75, .35]].forEach(([x, z]) => estrella(p, "#ffe58a", .1, { x, y: .77, z, rx: -PI / 2 }));
}
function cuna(p, o = {}) {
  p.en(o, () => {
    [-1, 1].forEach(l => p.aro("#c98b56", .5, .05, { x: l * .5, y: .52, ry: PI / 2, arco: PI, rx: PI, n: 14 }));
    p.caja("#e0a56b", 1.15, .1, .72, { y: .14 }).caja("#e0a56b", 1.15, .42, .07, { y: .2, z: .36 }).caja("#e0a56b", 1.15, .42, .07, { y: .2, z: -.36 }).caja("#c98b56", .07, .85, .78, { x: -.57, y: .15 }).caja("#c98b56", .07, .5, .78, { x: .57, y: .15 });
    p.esf("#fff", .3, { x: -.3, y: .5, sy: .4, sz: 1.05 }).esf("#e8b088", .24, { x: -.28, y: .66 }).esf("#6b4a35", .2, { x: -.36, y: .71 });
    p.esf(o.ropa || "#ffb3c7", .34, { x: .16, y: .52, sx: 1.25, sy: .75, sz: .95 });
    p.en({ x: -.28, y: .66, rx: -PI / 4, rz: PI / 2 }, () => { // carita dormida, mirando hacia arriba y al frente
      [-1, 1].forEach(l => p.aro("#2a1630", .04, .012, { x: l * .09, y: .03, z: .222, arco: PI, rz: PI, n: 12 }).esf("#ef8f86", .045, { x: l * .135, y: -.05, z: .185, sz: .5, n: 10 })); p.aro("#8a3b3b", .035, .011, { y: -.075, z: .222, arco: PI, rz: PI, n: 12 });
    });
  });
  return p;
}

/* ---------- Escenografía ---------- */
function ventana(p, x, y, z, w = .5, h = .65, marco = "#fff", dz = .05) { p.caja(marco, w + .14, h + .14, .08, { x, y: y - .07, z }).caja("#ffd27a", w, h, .03, { x, y, z: z + dz * Math.sign(dz) * (z >= 0 ? 1 : -1), m: "luz" }).caja(marco, .05, h, .04, { x, y, z: z + (z >= 0 ? .06 : -.06) }); }
function pino(p, x, z, s = 1, nieve = true) {
  p.en({ x, z, s }, () => { p.cil("#7a4b35", .16, .2, .5, { n: 7 }); [[1.1, 1.3, .4], [.85, 1.15, 1.1], [.58, 1, 1.75]].forEach(([r, h, y]) => { p.cono("#2f7a5a", r, h, { y, n: 9, plano: 1 }); if (nieve) p.cono("#f3f6ff", r * .62, h * .56, { y: y + h * .47, n: 9, plano: 1 }); }); });
}
function palmera(p, x, z, s = 1, inc = .25) {
  p.en({ x, z, s }, () => {
    let a = V(0, -.1, 0); const n = 9;
    for (let i = 1; i <= n; i++) {
      const b = V(Math.sin(i / n * 1.3) * inc * 4, i * .52, 0); barra(p, i % 2 ? "#b98458" : "#a9744c", a, b, .2 - i * .008, { n: 8 });
      for (let k = 0; k < 2; k++) { const t = V().lerpVectors(a, b, k / 2), g = (i * 2 + k) * 1.1; p.foco(i % 2 ? "#ffd35c" : "#ff7b6b", .06, t.x + Math.cos(g) * .24, t.y, t.z + Math.sin(g) * .24); }
      a = b;
    }
    for (let i = 0; i < 8; i++) { const g = i / 8 * PI * 2 + .2; p.en({ x: a.x, y: a.y, ry: g }, () => { p.esf(i % 2 ? "#3fa66a" : "#2f9160", .8, { x: .72, y: .1, sy: .1, sz: .32, rz: -.12, n: 10 }).esf(i % 2 ? "#2f9160" : "#3fa66a", .7, { x: 1.75, y: -.32, sy: .1, sz: .26, rz: -.75, n: 10 }); }); }
    [0, 2, 4].forEach(g => p.esf("#8a5a35", .17, { x: a.x + Math.cos(g) * .22, y: a.y - .15, z: Math.sin(g) * .22 }));
  });
}
function farol(p, x, z, c) { p.cil("#6b3f2a", .05, .06, .9, { x, z, n: 6 }).cil(c, .22, .16, .4, { x, z, y: .9, n: 6, m: "luz" }).cono("#7b2d3a", .27, .18, { x, z, y: 1.3, n: 6 }).halo(c, x, 1.1, z); }
function vela(p, x, z, c = "#fff4e0", h = .3) { p.cil(c, .07, .08, h, { x, z, n: 8 }).foco("#ffb84d", .05, x, h + .07, z); }
function oveja(p, x, z, ry = 0, s = 1) { p.en({ x, z, ry, s }, () => { p.roca("#fff7ec", .42, { y: .55, d: 1, sx: 1.25 }).esf("#5b3f4a", .19, { x: .52, y: .68, sx: 1.2 }); [[-.25, .16], [.25, .16], [-.25, -.16], [.25, -.16]].forEach(([a, b]) => p.cil("#5b3f4a", .05, .05, .32, { x: a, z: b, n: 6 })); p.esf("#fff7ec", .15, { x: .5, y: .86 }); }); }
function munecoNieve(p, x, z, s = 1, arena = false) {
  const c = arena ? "#f3c777" : "#ffffff";
  p.en({ x, z, s }, () => { p.esf(c, .6, { y: .5 }).esf(c, .44, { y: 1.25 }).esf(c, .32, { y: 1.84 }).cono("#ff8b3d", .07, .35, { y: 1.84, z: .3, rx: PI / 2 }); [-1, 1].forEach(l => { p.esf("#2a1630", .045, { x: l * .11, y: 1.93, z: .29, n: 8 }); barra(p, "#7a4b35", V(l * .4, 1.3, 0), V(l * .95, 1.65, .1), .035); }); [1.1, 1.3, 1.45].forEach(y => p.esf("#2a1630", .045, { y, z: .43, n: 8 })); if (arena) [-1, 1].forEach(l => p.cil("#e03a6a", .13, .13, .04, { x: l * .13, y: 1.93, z: .3, rx: PI / 2 })), p.cil("#ffe9b8", .5, .52, .05, { y: 2.08 }).cil("#ffe9b8", .24, .28, .24, { y: 2.1 }); else p.aro("#e03a44", .33, .1, { y: 1.58, rx: PI / 2 }).cil("#2a1c3a", .42, .42, .05, { y: 2.08 }).cil("#2a1c3a", .27, .27, .4, { y: 2.1 }); });
}

/* Estadio: óvalo blanco, sillas rojas, cancha y un gran arco iluminado */
function estadio(p) {
  const X = 2.15, Z = 2.1, e = { sx: X, sz: Z }, giro = (pts, c, o) => p.add(new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 56), c, { ...e, ...o });
  p.cil("#c8d0e6", 1.04, 1.06, .1, { ...e, n: 56 }).cil("#e9eefb", 1, .95, 1.3, { ...e, y: .08, n: 56 }); for (const [y, h] of [[.28, .3], [.78, .34]]) for (let i = 0; i < 44; i++) { const a = i / 44 * PI * 2, r = .955 + .05 * y / 1.3 + .004; p.caja(i % 11 === 5 ? "#d9222f" : "#ffdf9c", .2, h, .05, { x: Math.sin(a) * r * X, y, z: Math.cos(a) * r * Z, ry: a, m: "luz" }); }
  for (let i = 0; i < 28; i++) { const a = (i + .5) / 28 * PI * 2; barra(p, "#ffffff", V(Math.sin(a) * .97 * X, .1, Math.cos(a) * .97 * Z), V(Math.sin(a) * 1.05 * X, 1.5, Math.cos(a) * 1.05 * Z), .03, { n: 5 }); }
  giro([[1.0, 1.36], [1.07, 1.44], [1.05, 1.56], [.62, 1.7], [.6, 1.64]], "#fbfcff"); giro([[.36, .3], [.62, 1.0], [.66, 1.62]], "#d3222f"); giro([[.66, 1.62], [.62, 1.0], [.36, .3]], "#c01d2a");
  p.cil("#4fae57", .4, .4, .05, { ...e, y: .28, n: 40 }).caja("#ffffff", .03, .02, 1.05, { y: .33 }).aro("#ffffff", .2, .014, { y: .34, rx: PI / 2, n: 24 }); [-.62, .62].forEach(x => p.caja("#ffffff", .03, .02, .5, { x, y: .33 }));
  // el arco: dos cordones, celosía y luces
  const arco = (t, r, k) => V(-Math.cos(t * PI) * (X * 1.02 + r), .35 + Math.sin(t * PI) * (4.35 + r), .55 - Math.sin(t * PI) * .95 + k), N = 34, L = [[.12, 0], [-.1, .12], [-.1, -.12]];
  L.forEach(([r, k]) => p.add(new T.TubeGeometry(new T.CatmullRomCurve3([...Array(N + 1)].map((_, i) => arco(i / N, r, k))), 70, .042, 6), "#ffffff")); for (let i = 0; i < N; i++) L.forEach(([r, k], j) => { const [q, w] = L[(j + 1) % 3]; barra(p, "#ffffff", arco(i / N, r, k), arco((i + 1) / N, q, w), .02, { n: 4 }); });
  for (let i = 1; i < 18; i++) { const v = arco(i / 18, 0, 0); p.foco(i % 2 ? "#fff6d8" : "#ffffff", .06, v.x, v.y, v.z); } [.25, .38, .5, .62, .75].forEach(t => { const v = arco(t, 0, 0); [-.35, .35].forEach(q => barra(p, "#e6ecfb", v, V(v.x * .8 + q, 1.62, -.55), .012, { n: 4 })); });
  p.halo("#fff0c0", 0, 4.6, -.3).halo("#ffd08a", -1.2, .8, 2).halo("#ffd08a", 1.2, .8, 2).halo("#ffffff", 0, 1.7, 0);
}
function torreReloj(p) {
      p.caja("#c9a169", 2.1, .5, 2.1).caja("#e0bc82", 1.6, 5.2, 1.6, { y: .5 });
      for (let i = -2; i <= 2; i++) [0, 1].forEach(k => p.caja("#c9a169", k ? 1.7 : .12, 5, k ? .12 : 1.7, { x: k ? 0 : i * .34, z: k ? i * .34 : 0, y: .5 }));
      for (let y = 1.2; y < 5; y += .95) [.86, -.86].forEach(z => [-.5, -.17, .17, .5].forEach(x => p.caja("#ffd27a", .13, .5, .03, { x, y, z, m: "luz" })));
      p.caja("#c9a169", 2, .25, 2, { y: 5.6 }).caja("#e0bc82", 1.85, 1.75, 1.85, { y: 5.85 }).caja("#c9a169", 2.05, .22, 2.05, { y: 7.55 });
      [0, 1, 2, 3].forEach(k => p.en({ y: 6.72, ry: k * PI / 2 }, () => { p.cil("#3b2f57", .8, .8, .05, { z: .93, rx: PI / 2, n: 28 }).cil("#fff6d8", .7, .7, .06, { z: .94, rx: PI / 2, n: 28, m: "luz" }); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; p.caja("#3b2f57", .05, .13, .02, { x: Math.sin(a) * .53, y: Math.cos(a) * .53, z: 1.005, rz: -a }); } p.halo("#ffe9b0", 0, 0, 1.3); }));
      p.caja("#e0bc82", 1.4, .7, 1.4, { y: 7.75 }); [-.45, 0, .45].forEach(x => [.71, -.71].forEach(z => p.caja("#ffd27a", .22, .45, .03, { x, y: 7.85, z, m: "luz" })));
      p.cono("#4b5f7a", 1.35, 2.1, { y: 8.4, n: 4, ry: PI / 4, plano: 1 }).cono("#ffd35c", .1, .8, { y: 10.3, n: 6 }).halo("#ffe9b0", 0, 11, 0);
}
function adosada(p, c, k) {
      p.caja(c, 1.95, 3.5, 2.2).caja("#fff", 2, .16, 2.3, { y: 1.75 }).techo("#4c4566", 2.4, 1.15, 2.05, { y: 3.5, ry: PI / 2 }).techo("#f6f8ff", 2.0, .95, 2.1, { y: 3.8, ry: PI / 2 }).caja("#8f3b36", .4, 1.2, .4, { x: .6, y: 4 }).caja("#f6f8ff", .48, .14, .48, { x: .6, y: 5.2 });
      [1.1, -1.1].forEach(z => { [-.45, .45].forEach(q => ventana(p, q, 2.25, z, .42, .75)); ventana(p, .45, .75, z, .5, .7); p.caja(["#1c4f80", "#1f7a5c", "#e3a92b"][k], .55, 1.2, .1, { x: -.45, z: z + Math.sign(z) * .03 }).corona("#2f7a5a", .14, .05, { x: -.45, y: .9, z: z + Math.sign(z) * .12, n: 14 }).halo("#ffbf6b", 0, 1.6, z + Math.sign(z) * .4); });
}
function cabina(p) {
      p.caja("#a81f2b", 1.05, .15, 1.05).caja("#d92b36", .95, 2.1, .95, { y: .15 }).caja("#a81f2b", 1.08, .12, 1.08, { y: 2.2 }).caja("#fff6d8", .8, .16, 1.1, { y: 2.32, m: "luz" }).esf("#d92b36", .56, { y: 2.42, sy: .5 }).esf("#f6f8ff", .48, { y: 2.55, sy: .4 });
      [0, 1, 2, 3].forEach(k => p.en({ ry: k * PI / 2 }, () => { for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) p.caja("#ffe4a3", .19, .27, .02, { x: (i - 1) * .24, y: .45 + j * .33, z: .48, m: "luz" }); }));
      p.halo("#ffbf6b", 0, 1.3, .8).halo("#ffbf6b", 0, 1.3, -.8);
}
function casaPlaya(p, c = "#ff9f8f") {
      [[-1.6, 1], [1.6, 1], [-1.6, -1], [1.6, -1]].forEach(([x, z]) => p.cil("#fff", .12, .12, .9, { x, z, n: 8 }));
      p.caja("#fff", 4.4, .16, 3.4, { y: .85 }).caja(c, 3.6, 2, 2.3, { y: 1 }).techo("#fff6ea", 3.1, 1.15, 4.4, { y: 3, ry: PI / 2 }).techo("#38b8b0", 2.7, 1.05, 4.45, { y: 3.18, ry: PI / 2 });
      [1.17, -1.17].forEach(z => { ventana(p, -1.1, 1.55, z, .7, .75); ventana(p, 1.1, 1.55, z, .7, .75); p.caja("#38b8b0", .7, 1.4, .1, { y: 1, z }).halo("#ffbf6b", -1.1, 2, z + Math.sign(z) * .4).halo("#ffbf6b", 1.1, 2, z + Math.sign(z) * .4); });
      for (let i = 0; i < 4; i++) p.caja("#fff", 1, .14, .35, { y: .66 - i * .2, z: 1.8 + i * .3 });
      for (let i = -4; i <= 4; i++) if (Math.abs(i) > 1) p.caja("#fff", .06, .5, .06, { x: i * .5, y: 1, z: 1.65 });
      [-1.6, 1.6].forEach(x => p.caja("#fff", 1.2, .06, .08, { x, y: 1.5, z: 1.65 }));
      guirnalda(p, V(-2.1, 2.95, 1.7), V(2.1, 2.95, 1.7), 12, .3);
}
function edificio(p, x, w, h, col, o = {}) {
  const d = 2.6; p.en({ x, z: -3.55 }, () => {
    p.caja(col, w, h, d).caja("#f1e4d2", w + .1, .14, d + .1, { y: h }).caja("#8a4a35", w * .4, .55, 1, { y: h, x: w * .12 });
    const n = Math.max(2, Math.round(w / .75)), a = .42;
    for (let y = 1.5; y < h - .5; y += .95) {
      p.caja("#f1e4d2", w + .04, .07, d + .04, { y: y - .22 });
      [d / 2, -d / 2].forEach(z => { for (let i = 0; i < n; i++) p.caja(azar() < .72 ? "#ffd27a" : "#53618c", a, .52, .05, { x: (i - (n - 1) / 2) * w / n, y, z, m: "luz" }); });
      if (azar() < .6) { p.caja("#8a4a35", a + .3, .22, .24, { x: (azar(n) | 0) * w / n - (n - 1) / 2 * w / n, y: y - .12, z: d / 2 + .1 }); }
    }
    for (let k = 0; k < 8; k++) p.foco(FIESTA[k % 5], .055, -w / 2 + (k + .5) * w / 8, h + .2, d / 2 + .06);
    p.caja("#3a3550", .6, 1.02, .06, { x: -w * .24, z: d / 2 }).caja("#ffd27a", w * .4, .6, .05, { x: w * .2, y: .3, z: d / 2, m: "luz" }); for (let i = 0; i < 6; i++) p.caja(i % 2 ? "#fff" : o.toldo || "#d92b4a", w * .92 / 6, .1, .6, { x: (i - 2.5) * w * .92 / 6, y: 1.12, z: d / 2 + .26, rx: .28 });
    p.halo("#ffbf6b", w * .2, .7, d / 2 + .4);
  });
}
const LADRILLO = "#b4532f";
function muro(p, c, w, h, d) { // ladrillo a la vista: hiladas claras y ladrillos de otro tono
  p.caja(c, w, h, d); for (let y = .16; y < h - .05; y += .16) p.caja(mezcla(c, "#f0cdb0", .42), w + .012, .018, d + .012, { y });
  const n = Math.round(w / .3), t = [tono(c, .82), tono(c, 1.16), mezcla(c, "#e8a070", .4), tono(c, .92)]; for (let f = 0; f < h / .16 - 1; f++) for (let i = 0; i < n; i++) if (azar() < .3) [1, -1].forEach(l => p.caja(t[azar(4) | 0], .25, .115, .02, { x: (i + .5 + (f % 2 ? .25 : -.25) - n / 2) * (w - .2) / n, y: f * .16 + .035, z: l * (d / 2 + .002) }));
}
/* Edificio de ladrillo, cuatro pisos y terraza */
function edificioLadrillo(p, x, c = "#ad4f2e") {
  const w = 4.4, d = 2.6, h = 6.35, m = "#fff3e2", z = d / 2; p.en({ x, z: -3.55 }, () => {
    muro(p, c, w, h, d); p.caja(m, w + .16, .16, d + .16, { y: h }).caja(tono(c, .85), w + .06, .3, d + .06, { y: h + .16 }).caja(m, w + .12, .07, d + .12, { y: h + .46 });
    [1.62, 2.8, 3.98, 5.16].forEach((y, f) => {
      p.caja(m, w + .08, .1, d + .08, { y: y - .1 }); [-1.55, -.52, .52, 1.55].forEach((q, i) => { ventana(p, q, y + .2, z, .72, .68, m); if ((i + f) % 2) p.caja("#7d3a24", .86, .14, .2, { x: q, y: y + .02, z: z + .12 }).roca("#4f9a55", .12, { x: q - .22, y: y + .2, z: z + .14, d: 1 }).roca("#ff5b7f", .1, { x: q, y: y + .2, z: z + .15 }).roca("#5dab62", .12, { x: q + .22, y: y + .2, z: z + .14, d: 1 }); ventana(p, q, y + .2, -z, .6, .6, m); });
      for (let k = 0; k < 12; k++) p.foco(FIESTA[(k + f) % 5], .05, -w / 2 + (k + .5) * w / 12, y - .16 - (k % 2) * .05, z + .08);
    });
    // portería
    p.caja("#3a2c44", 1.5, 1.36, .06, { z }).caja("#ffd99a", .6, 1.16, .05, { x: -.34, y: .06, z: z + .03, m: "luz" }).caja("#ffd99a", .6, 1.16, .05, { x: .34, y: .06, z: z + .03, m: "luz" }).caja(m, 2.1, .13, .75, { y: 1.42, z: z + .34 }).caja("#d6cede", 1.8, .09, .6, { z: z + .3 });
    [-.34, .34].forEach(q => p.corona("#2f7a5a", .18, .06, { x: q, y: .78, z: z + .09, n: 18 }).esf("#d92b4a", .05, { x: q, y: .61, z: z + .14 })); [-1.5, 1.5].forEach(q => ventana(p, q, .5, z, .9, .72, m)); p.halo("#ffbf6b", 0, 1, z + .5).halo("#ffbf6b", -1.5, .9, z + .4).halo("#ffbf6b", 1.5, .9, z + .4);
    // terraza
    p.en({ x: -1.1, y: h + .46 }, () => p.caja(c, 1.5, .85, 1.5).caja(m, 1.62, .1, 1.62, { y: .85 }).caja("#ffd27a", .7, .42, .05, { y: .2, z: .76, m: "luz" })); if (NAV) p.en({ x: 1.05, y: h + .4, z: .2, s: .5 }, () => pino(p, 0, 0, 1, false)); for (let k = 0; k < 9; k++) p.foco(FIESTA[k % 5], .06, -w / 2 + (k + .5) * w / 9, h + .62, z + .05);
  });
}
function balcon(p, z) { // sale del segundo piso, con baranda, materas y luces
  p.caja("#fff3dc", 2.02, .13, .86, { y: 1.8, z: z + .42 }); [-.8, .8].forEach(x => barra(p, "#fff3dc", V(x, 1.42, z + .02), V(x, 1.8, z + .55), .05));
  p.caja("#fff3dc", .92, 1.32, .06, { y: 1.93, z }).caja("#ffd99a", .33, 1.14, .05, { x: -.2, y: 1.97, z: z + .03, m: "luz" }).caja("#ffd99a", .33, 1.14, .05, { x: .2, y: 1.97, z: z + .03, m: "luz" });
  const F = z + .8, y = 1.93; for (let i = 0; i <= 12; i++) p.caja("#2f2a3d", .035, .5, .035, { x: -.96 + i * .16, y, z: F }); [-.96, .96].forEach(x => { for (let i = 0; i < 5; i++) p.caja("#2f2a3d", .035, .5, .035, { x, y, z: z + .1 + i * .15 }); p.caja("#2f2a3d", .06, .05, .8, { x, y: y + .5, z: z + .42 }); }); p.caja("#2f2a3d", 1.98, .06, .06, { y: y + .5, z: F });
  [-.72, .72].forEach(x => p.cil("#c65d3b", .13, .1, .2, { x, y, z: F - .2, n: 12 }).roca("#4f9a55", .19, { x, y: y + .32, z: F - .2, d: 1 }).esf("#ff5b7f", .06, { x: x + .08, y: y + .42, z: F - .06 }).esf("#ffd35c", .05, { x: x - .09, y: y + .36, z: F - .05 })); guirnalda(p, V(-.96, y + .48, F + .04), V(.96, y + .48, F + .04), 11, .22); p.halo("#ffbf6b", 0, 2.6, z + .5);
}
function casaClasica(p, x, o) {
  const w = 4.5, d = 2.5, h = 3.5, m = o.marco || "#fff"; p.en({ x, z: -3.55 }, () => {
    o.ladrillo ? muro(p, o.c, w, h, d) : p.caja(o.c, w, h, d); p.caja(m, w + .1, .12, d + .12, { y: 1.78 }); if (o.balcon) balcon(p, d / 2);
    if (o.plano) p.caja(o.techo, w + .5, .22, d + .5, { y: h }).caja(o.c, 1.7, .8, 1.5, { x: -.9, y: h + .2 }).caja("#ffd27a", .8, .4, .05, { x: -.9, y: h + .4, z: .76, m: "luz" }).caja("#c65d3b", 1.3, .28, .5, { x: 1.2, y: h + .22, z: .8 }).roca("#4f9a55", .34, { x: .9, y: h + .65, z: .8, d: 1 }).roca("#5dab62", .3, { x: 1.45, y: h + .62, z: .8, d: 1 });
    else { p.techo(o.techo, d + .8, 1.15, w + .5, { y: h, ry: PI / 2 }); p.caja("#8a4a35", .4, .8, .4, { x: w * .3, y: h + .55, z: -.2 }); }
    [-1.45, 0, 1.45].forEach((q, i) => { if (o.balcon && i === 1) return; ventana(p, q, 2.15, d / 2, .72, .85, m); if (!o.plano || i !== 1) p.caja("#c65d3b", .95, .17, .24, { x: q, y: 1.93, z: d / 2 + .15 }).roca("#ff5b7f", .11, { x: q - .28, y: 2.14, z: d / 2 + .17 }).roca("#ffd35c", .11, { x: q, y: 2.15, z: d / 2 + .17 }).roca("#ff5b7f", .11, { x: q + .28, y: 2.14, z: d / 2 + .17 }); });
    p.caja(m, .98, 1.55, .08, { z: d / 2 }).caja(o.puerta, .78, 1.42, .14, { z: d / 2 }).corona("#2f7a5a", .2, .065, { y: .98, z: d / 2 + .12, n: 18 }).esf("#d92b4a", .06, { y: .79, z: d / 2 + .18 }).esf("#ffcf4d", .045, { x: .28, y: .66, z: d / 2 + .1, m: "oro", n: 8 }).caja("#e9e2ee", 1.3, .1, .5, { z: d / 2 + .3 });
    [-1.45, 1.45].forEach(q => ventana(p, q, .62, d / 2, .85, .85, m)); p.halo("#ffbf6b", 0, 1.6, d / 2 + .4).halo("#ffbf6b", -1.45, 1, d / 2 + .4).halo("#ffbf6b", 1.45, 1, d / 2 + .4);
    [-1.2, 0, 1.2].forEach(q => ventana(p, q, 2.15, -d / 2, .6, .75, m)); for (let k = 0; k < 14; k++) p.foco(FIESTA[k % 5], .06, -w / 2 + (k + .5) * w / 14, h - .02 - (k % 2) * .07, d / 2 + (o.plano ? .27 : .42));
  });
}
function arbolCalle(p, x, z, s = 1) { p.en({ x, z, s }, () => { p.cil("#7a4b35", .07, .11, .9, { n: 7 }).roca("#4f9a55", .55, { y: 1.3, d: 1 }).roca("#5dab62", .38, { x: .28, y: 1.55, z: .12, d: 1 }); for (let i = 0; i < 7; i++) p.foco(FIESTA[i % 5], .05, Math.cos(i * 2.2) * .52, 1.1 + (i % 4) * .16, Math.abs(Math.sin(i * 2.2)) * .5); }); }
const COCHES = {
  articulado(p) { p.en({ s: .74 }, () => { [-1.95, 1.95].forEach((x, k) => { p.caja("#d9222f", 3.5, 1.5, 1.15, { x, y: .28 }).caja("#ffe4a3", 3, .58, 1.19, { x, y: .92, m: "luz" }).caja("#ffd35c", 3.52, .1, 1.18, { x, y: .52 }).caja("#b81a27", 3.5, .08, 1.15, { x, y: 1.78 }); for (let i = 0; i < 5; i++) p.caja("#d9222f", .07, .6, 1.21, { x: x - 1.2 + i * .6, y: .91 }); [-1.1, 1.1].forEach(q => p.cil("#2c2745", .3, .3, 1.2, { x: x + q, y: .3, z: -.6, rx: PI / 2 })); }); p.caja("#3a3550", .44, 1.35, 1.02, { y: .34 }).caja("#9be2ff", .06, .7, .95, { x: 3.7, y: .85, m: "luz" }).foco("#fff0c0", .1, 3.72, .5, .35).foco("#fff0c0", .1, 3.72, .5, -.35).foco("#ff5b5b", .07, -3.72, .5, .35); }); },
  bus(p) { p.en({ s: .8 }, () => { p.caja("#d92b36", 3.3, 2.35, 1.2, { y: .28 }).caja("#ffe4a3", 2.9, .5, 1.24, { y: .85, m: "luz" }).caja("#ffe4a3", 2.9, .5, 1.24, { y: 1.8, m: "luz" }).caja("#fff", 3.32, .1, 1.23, { y: 1.5 }).caja("#f6f8ff", 3.2, .1, 1.1, { y: 2.62 }); for (let i = 0; i < 5; i++) p.caja("#d92b36", .09, 1.6, 1.26, { x: -1.2 + i * .6, y: .8 }); [-1, 1].forEach(q => p.cil("#2c2745", .32, .32, 1.26, { x: q, y: .32, z: -.63, rx: PI / 2 })); p.foco("#fff0c0", .1, 1.68, .55, .35).foco("#fff0c0", .1, 1.68, .55, -.35).corona("#2f9a5c", .24, .08, { x: 1.7, y: 1.3, ry: PI / 2 }); }); },
  carro(p) { p.en({ s: .95 }, () => { p.caja("#4fd6c4", 2.4, .42, 1.1, { y: .24 }).caja("#fff", 2.42, .08, 1.12, { y: .4 }).caja("#4fd6c4", .7, .16, 1.02, { x: .78, y: .64 }).caja("#ff8f7e", .9, .2, .86, { x: -.25, y: .6 }).caja("#ff8f7e", .16, .42, .86, { x: -.72, y: .62 }).caja("#9be2ff", .06, .36, .92, { x: .38, y: .68, rz: .25 }); [-.75, .75].forEach(q => p.cil("#2c2745", .27, .27, 1.14, { x: q, y: .27, z: -.57, rx: PI / 2 }).cil("#fff", .13, .13, 1.17, { x: q, y: .27, z: -.585, rx: PI / 2 })); p.foco("#fff0c0", .09, 1.22, .48, .36).foco("#fff0c0", .09, 1.22, .48, -.36); if (NAV) p.cono("#2f7a5a", .3, .9, { x: -1, y: .66, n: 8 }).foco("#ffd35c", .07, -1, 1.6, 0); }); }
};
// Letrero de destino: cada bus va para la ciudad de los otros
function letrero(txt, w, h, fondo, color) {
  const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext("2d"), x = new T.CanvasTexture(c); x.encoding = T.sRGBEncoding;
  const pinta = () => { g.fillStyle = fondo; g.fillRect(0, 0, 512, c.height); g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${c.height * .74}px Figtree,sans-serif`; g.fillText(txt, 256, c.height * .54, 480); x.needsUpdate = true; };
  pinta(); document.fonts?.load("700 40px Figtree").then(pinta).catch(() => { }); return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: x }));
}
/* Rascacielos con columnas y líneas de luz en tres colores (por ejemplo, los de una bandera) */
function rascacielos(p, luces = ["#ff5b8a", "#5bb8ff", "#ffd35c"]) {
  const H = 7.9, w = 1.9, b = w * .8, N = 8, y0 = .35, BANDERA = [[luces[0], 0, .25], [luces[1], .25, .5], [luces[2], .5, 1]];
  p.caja("#d8d3de", 3.1, .22, 2.6).caja("#33384f", w - .1, H, b, { y: y0 - .15 }).caja("#33384f", b, H, w - .1, { y: y0 - .15 });
  for (let k = 0; k < 4; k++) p.en({ ry: k * PI / 2 }, () => {
    for (let i = 0; i < N; i++) {
      const x = (i / (N - 1) - .5) * (b - .1), z = w / 2; p.caja("#f4f1f6", .1, H + .06, .16, { x, y: y0 - .15, z: z - .05 }); if (k === 2) continue;
      BANDERA.forEach(([c, a, d]) => p.caja(c, .062, (d - a) * (H - .75) - .04, .03, { x, y: .85 + a * (H - .75), z: z + .035, m: "luz" }));
      if (i < N - 1) for (let y = 1; y < H - .3; y += .3) if (azar() < .16) p.caja("#ffe2a0", .075, .15, .02, { x: x + (b - .1) / (N - 1) / 2, y, z: z - .04, m: "luz" });
    }
    p.caja("#ffd27a", b * .8, .42, .03, { y: .24, z: w / 2 + .05, m: "luz" });
  });
  // techo: más angosto arriba, con lucecitas blancas
  p.add(new T.CylinderGeometry(w * .53, w * .68, .42, 4, 1).rotateY(PI / 4).translate(0, .21, 0), "#e6e1ea", { y: H + .2, plano: 1 }).caja("#6d6880", w * .5, .16, w * .5, { y: H + .6 }).cil("#c9c4d4", .02, .04, .7, { x: .25, y: H + .7, n: 6 }).foco("#ff5b5b", .05, .25, H + 1.42, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; p.foco("#fff6dc", .045, Math.cos(a) * w * .36, H + .68, Math.sin(a) * w * .36); }
  p.halo(luces[2], 0, H * .8, w / 2 + .4).halo(luces[1], 0, H * .42, w / 2 + .4).halo(luces[0], 0, H * .22, w / 2 + .4);
}
/* ---------- Monumentos: cada uno se dibuja en el centro (x 0, z 0) y mide máximo 5 de ancho y 9 de alto ---------- */
const HITOS = {
  iglesia_cerro(p) {
    p.en({ s: .82 }, () => {
      const cs = ["#4f7f56", "#5b8c5b", "#47743f"].map(lin);
      [[0, 3.3, 6.6], [-3.6, 2.7, 4.6], [3.5, 2.7, 4.2], [-1.9, 2.4, 4.4], [1.8, 2.4, 4]].forEach(([x, r, h], k) => { let c; p.add(new T.ConeGeometry(r, h, 11, 4).toNonIndexed().translate(0, h / 2, 0), (v, i) => i % 3 ? c : (c = cs[azar(3) | 0]), { plano: 1, x, z: k ? -.4 : 0 }); });
      p.cil("#5b8c5b", .75, 1.05, .4, { y: 5.45, n: 10, plano: 1 }).caja("#fff", 1.15, .75, .75, { y: 5.8 }).techo("#c65d3b", .95, .36, 1.3, { y: 6.55, ry: PI / 2 }).caja("#fff", .45, 1.45, .45, { x: .52, y: 5.8, z: .1 }).cono("#c65d3b", .38, .45, { x: .52, y: 7.25, z: .1, n: 4, ry: PI / 4 }).caja("#fff", .05, .4, .05, { x: .52, y: 7.65, z: .1, m: "luz" }).caja("#fff", .22, .05, .05, { x: .52, y: 7.86, z: .1, m: "luz" }).halo("#fff0c0", .52, 7.85, .1).halo("#ffd08a", -.2, 6.1, .6);
      [-.3, .05].forEach(x => [.39, -.39].forEach(z => p.caja("#ffd27a", .16, .32, .03, { x, y: 5.98, z, m: "luz" }))); for (let i = 0; i < 16; i++) { const t = i / 16; p.foco("#ffcf7a", .05, Math.sin(i * .8) * (1.5 - t), 2.6 + t * 2.9, 3.3 * (1 - (2.6 + t * 2.9) / 6.6) + .1); }
    });
  },
  torre_reloj(p) { p.en({ s: .82 }, () => torreReloj(p)); },
  rascacielos(p, L) { rascacielos(p, L.luces); },
  estadio(p) { p.en({ z: -1.2, s: 1.05 }, () => estadio(p)); },
  torre_hierro(p) {
    const c = "#a87449", o = "#8a5a3a", R = y => .2 + 1.45 * Math.pow(1 - y / 8, 2.1), E = y => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => V(a * R(y), y, b * R(y)));
    for (let i = 0; i < 12; i++) { const y0 = i * .62, y1 = y0 + .62, A = E(y0), B = E(y1); A.forEach((a, k) => { barra(p, c, a, B[k], .075 - i * .004, { n: 5 }); if (i > 1) { barra(p, o, a, B[(k + 1) % 4], .025, { n: 4 }); barra(p, o, A[(k + 1) % 4], B[k], .025, { n: 4 }); } }); }
    [[1.24, .3], [3.1, .22], [7.4, .2]].forEach(([y, h]) => { const w = R(y) * 2 + .28; p.caja(c, w, h, w, { y }).caja("#ffd27a", w + .03, .08, w + .03, { y: y + h * .4, m: "luz" }); });
    [0, 1].forEach(k => [-1, 1].forEach(l => p.aro(c, .92, .06, { x: k ? l * 1.3 : 0, z: k ? 0 : l * 1.3, y: .3, ry: k ? PI / 2 : 0, arco: PI, n: 20 }))); p.cil(c, .03, .07, .9, { y: 7.6, n: 6 }).foco("#fff0c0", .09, 0, 8.55, 0);
    for (let i = 0; i < 40; i++) { const y = i * .19, k = E(y)[i % 4]; p.foco("#ffd98a", .045, k.x, k.y, k.z); }
  },
  faro(p) {
    p.roca("#8f7a86", 1.5, { y: .1, sy: .45, d: 1 }).roca("#7c6876", 1, { x: 1.1, y: .05, z: .5, sy: .45, d: 1 }); for (let i = 0; i < 6; i++) p.cil(i % 2 ? "#e8404a" : "#ffffff", .86 - i * .07, .93 - i * .07, .85, { y: .5 + i * .85, n: 26 });
    p.cil("#3a3550", .78, .78, .12, { y: 5.6, n: 24 }).cil("#ffe9a8", .36, .36, .75, { y: 5.72, n: 18, m: "luz" }).cono("#e8404a", .62, .6, { y: 6.47, n: 20 }).esf("#ffd35c", .09, { y: 7.1, m: "oro" }).halo("#ffe9a8", 0, 6.1, 0).halo("#ffe9a8", 0, 6.1, .3); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; p.caja("#3a3550", .04, .35, .04, { x: Math.cos(a) * .73, z: Math.sin(a) * .73, y: 5.7 }); }
    p.caja("#6b3f2a", .5, .9, .1, { y: .5, z: .9 }); [1.9, 3.2, 4.5].forEach(y => p.caja("#ffd27a", .24, .4, .05, { y, z: .87 - (y - .5) * .082, m: "luz" }));
  },
  puente(p) {
    const c = "#d9482f"; p.cil("#4fa6cf", 2.7, 2.7, .05, { y: .02, sz: .6, n: 40 }).caja(c, 5.2, .16, .9, { y: 1.5 }).caja("#494463", 5.2, .04, .7, { y: 1.67 });
    [-1.3, 1.3].forEach(x => { [-.42, .42].forEach(z => p.caja(c, .24, 5.4, .16, { x, z })); [2.4, 3.6, 4.9].forEach(y => p.caja(c, .2, .24, .9, { x, y })); p.foco("#ff5b5b", .07, x, 5.6, 0); });
    const y = x => Math.abs(x) <= 1.3 ? 2.1 + 3.2 * (x / 1.3) ** 2 : 5.3 - (Math.abs(x) - 1.3) / 1.3 * 3.6; [-.42, .42].forEach(z => { for (let i = 0; i < 26; i++) { const a = -2.6 + i * .2; barra(p, c, V(a, y(a), z), V(a + .2, y(a + .2), z), .035, { n: 5 }); barra(p, "#f0a08c", V(a, 1.6, z), V(a, y(a), z), .012, { n: 4 }); if (i % 2) p.foco("#ffd98a", .045, a, y(a) + .06, z); } });
  },
  molino(p) {
    p.cil("#f4ead8", .72, 1.15, 3.6, { n: 10, plano: 1 }).cono("#8a4a35", .95, 1, { y: 3.6, n: 10 }).caja("#6b3f2a", .55, 1, .1, { y: 0, z: 1.1 }).caja("#ffd27a", .35, .45, .05, { y: 1.9, z: .93, m: "luz" });
    p.en({ y: 3.7, z: 1, rz: .4 }, () => { p.esf("#6b3f2a", .16); [0, 1, 2, 3].forEach(k => p.en({ rz: k * PI / 2 }, () => { p.caja("#6b3f2a", .1, 2.2, .06).caja("#fff3dc", .5, 1.7, .03, { x: .28, y: .45 }); [.8, 1.2, 1.6, 2].forEach(y => p.caja("#c98b56", .5, .03, .05, { x: .28, y })); })); });
    [["#ff5b7f", -1.6], ["#ffd35c", -1.25], ["#ff8fd0", 1.35], ["#ff5b7f", 1.7]].forEach(([c, x]) => [0, .4, .8].forEach(z => p.cil("#4f9a55", .02, .02, .3, { x, z: 1 + z, n: 4 }).esf(c, .1, { x, y: .36, z: 1 + z, n: 8 })));
  }
};

/* ---------- Casas ---------- */
const CASAS_3D = {
  clasica(p, x, c) { casaClasica(p, x, { c, techo: "#6b3a45", puerta: "#1f7a5c", marco: "#ffffff" }); },
  balcon(p, x, c) { casaClasica(p, x, { c, techo: "#7c4a3c", puerta: "#2f6db5", marco: "#fff3dc", ladrillo: 1, balcon: 1 }); },
  terraza(p, x, c) { casaClasica(p, x, { c, techo: "#e9dfd2", puerta: "#7a4b35", marco: "#ffffff", plano: 1 }); },
  edificio(p, x, c) { edificioLadrillo(p, x, c); },
  playa(p, x, c) { p.en({ x, z: -4.6, s: .92 }, () => casaPlaya(p, c)); },
  adosada(p, x, c) { [[c, -1.7], [tono(c, .8), 0], [mezcla(c, "#ffffff", .25), 1.7]].forEach(([k, q], i) => p.en({ x: x + q, z: -3.7, s: .86 }, () => adosada(p, k, i))); }
};
const CASA_DE = { montana: "clasica", ciudad: "edificio", nieve: "adosada", playa: "playa", campo: "balcon" }, COLOR_CASA = ["#cf2431", "#d9a441", "#3f8f86", "#b4532f", "#7a6bb0", "#5b8fc9"];
const COCHE_DE = { montana: "articulado", ciudad: "bus", nieve: "bus", playa: "carro", campo: "carro" }, PISCINA = { x: 3.6, z: -5.2, r: 2.2 };

/* ---------- Un pedazo de calle. L: { paisaje, ancho, casas: [{ dx, estilo, color }], hito, hitoX, uno } ---------- */
function pedazo(p, L) {
  const W = L.ancho, m = W / 2, libre = x => !L.casas.some(c => Math.abs(c.cx - x) < 3) && (!L.hito || Math.abs(L.hitoX - x) > 2.4);
  losa(p, { montana: "piedra", ciudad: "piedra", nieve: "nieve", playa: "arena", campo: "pasto" }[L.paisaje] || "piedra", W);
  L.casas.forEach((c, i) => (CASAS_3D[c.estilo] || CASAS_3D.clasica)(p, c.cx, c.color));
  if (L.hito) p.en({ x: L.hitoX, z: L.hito === "iglesia_cerro" ? -7 : -5.2 }, () => HITOS[L.hito](p, L));
  const fila = (n, f) => { for (let i = 0; i < n; i++) f(-m + (i + .5) * W / n, i); };
  if (L.paisaje === "montana") { const cs = ["#4f7f56", "#5b8c5b", "#47743f"]; fila(Math.round(W / 4), (x, i) => (L.hito === "estadio" || L.hito === "puente") && Math.abs(L.hitoX - fijo(x, m - 2.6)) < 4 ? 0 : p.cono(cs[i % 3], 2.6, 3.6 + (i * 7 % 5) * .55, { x: fijo(x, m - 2.6), z: -7.6, n: 9, plano: 1 })); fila(Math.round(W / 4), x => { if (libre(x)) arbolCalle(p, x, -4.6, 1.35); }); }
  if (L.paisaje === "ciudad") { fila(Math.round(W / 3.2), (x, i) => { if (!L.hito || Math.abs(L.hitoX - x) > 2.2) p.en({ z: -4 }, () => edificio(p, fijo(x, m - 1.2), 2.4, 5.2 + (i * 5 % 4) * .8, ["#d9b38c", "#b98f8f", "#a7a3c4", "#c9a27a"][i % 4], { toldo: "#1f7a5c" })); }); }
  if (L.paisaje === "nieve") { fila(Math.round(W / 2.6), (x, i) => pino(p, fijo(x, m - 1), -8 + (i % 2) * .7, .8 + (i * 3 % 4) * .12)); [[-m + 1.1, 4.4, .6], [m - 1.2, 4.6, .45]].forEach(([x, z, r]) => p.esf("#fff", r, { x, z, y: ANDEN, sy: .35 })); if (NAV) p.en({ y: ANDEN }, () => munecoNieve(p, m - 1.2, 3.5, .8)); }
  if (L.paisaje === "playa") {
    if (L.piscina) p.cil("#e9fffb", PISCINA.r + .22, PISCINA.r + .3, .16, { x: PISCINA.x, z: PISCINA.z, n: 40 }).cil("#36c6c3", PISCINA.r, PISCINA.r, .05, { x: PISCINA.x, z: PISCINA.z, y: .13, n: 40 });
    fila(Math.max(3, Math.round(W / 4.4)), (x, i) => palmera(p, fijo(x, m - 1), i % 2 ? -7.6 : -8.2, .8 + (i % 3) * .08, i % 2 ? .2 : -.2)); palmera(p, m - .9, -2.7, .7, -.22);
    p.en({ x: -m + .8, z: -1.9, y: ANDEN, rz: .1, ry: .2 }, () => p.esf("#ffd35c", .36, { y: .95, sy: 2.6, sz: .18 }).esf("#ff5b7f", .365, { y: .95, sy: 2.4, sx: .22, sz: .2 })); if (NAV) p.en({ y: ANDEN }, () => munecoNieve(p, m - 1.1, 3.7, .75, true));
    p.en({ x: -m + 1.1, z: 4.1, y: ANDEN }, () => { p.cil("#fff", .05, .05, 2, { n: 6 }); for (let i = 0; i < 8; i++) p.add(new T.ConeGeometry(1, .5, 3, 1, false, i * PI / 4, PI / 4).translate(0, .25, 0), i % 2 ? "#ff5b5b" : "#fff", { y: 1.75 }); });
  }
  if (L.paisaje === "campo") { fila(Math.round(W / 4), (x, i) => p.esf(["#7fae62", "#8bbb6c", "#74a35a"][i % 3], 2.6, { x: fijo(x, m - 2.6), z: -8, y: -.2, sy: .55 + (i % 3) * .12, sz: .5, n: 18 })); fila(Math.round(W / 3), (x, i) => { if (libre(x)) arbolCalle(p, x, -5 - (i % 2), 1.6); }); [[-m + 1.3, -2.8, .4], [m - 1.4, -3.2, 2.6]].forEach(([x, z, r]) => oveja(p, x, z, r, .9)); }
  if (L.paisaje !== "playa" && L.paisaje !== "nieve") [-1, 1].forEach(l => arbolCalle(p, l * (m - 1.1), -1.7, .8));
}
const fijo = (x, m) => Math.min(m, Math.max(-m, x));
/* Para fiestas que no son Navidad: un ramo gigante de globos en vez del árbol */
function ramoGlobos(p) { p.cil("#b03a4a", 1, 1.2, .3, { n: 24 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, t = i / 26, r = 1.9 * Math.sin((t * .8 + .15) * PI), y = 2.6 + t * 3.8, x = Math.cos(a) * r, z = Math.sin(a) * r, c = FIESTA[i % 5]; p.esf(c, .62, { x, y, z, sy: 1.15, n: 18 }).esf("#fff", .12, { x: x - .2, y: y + .28, z: z + .48, sy: 1.4, n: 8 }); barra(p, "#fff3dc", V(x, y - .65, z), V(0, .3, 0), .014, { n: 4 }); } }


/* ---------- Regalos ---------- */
function cajaRegalo(p, c, cinta, tapa = true) {
  p.caja(c, 1, .78, 1).caja(cinta, .2, .79, 1.02).caja(cinta, 1.02, .79, .2);
  if (tapa) p.en({ y: .78 }, () => tapaRegalo(p, c, cinta));
}
function tapaRegalo(p, c, cinta) {
  p.caja(c, 1.12, .2, 1.12).caja(cinta, .21, .21, 1.14).caja(cinta, 1.14, .21, .21);
  [0, 1, 2, 3].forEach(i => p.aro(cinta, .17, .055, { x: Math.cos(i * PI / 2 + .78) * .19, z: Math.sin(i * PI / 2 + .78) * .19, y: .32, ry: -(i * PI / 2 + .78), rz: .5, n: 14 }));
  p.esf(cinta, .1, { y: .27 });
}
/* ---------- Tarjeta de regalo: cuerpo 3D, dibujo que sale al frente y texto impreso ---------- */
const FORMA_TARJETA = (() => { const w = 1.6, h = 1, r = .17, s = new T.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, PI / 2, PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, PI, PI * 1.5); return s; })();
const texTarjeta = {};
function impresa(r) {
  const id = r.id; if (texTarjeta[id]) return texTarjeta[id];
  const o = JUEGO.personas[id], t = r.tarjeta, c = document.createElement("canvas"); c.width = 1280; c.height = 800; const g = c.getContext("2d"), x = texTarjeta[id] = new T.CanvasTexture(c); x.encoding = T.sRGBEncoding; x.anisotropy = 4;
  const pinta = () => {
    const gr = g.createLinearGradient(0, 0, 1280, 800); gr.addColorStop(0, t.color[0]); gr.addColorStop(1, t.color[1]); g.fillStyle = gr; g.fillRect(0, 0, 1280, 800);
    g.fillStyle = "rgba(255,255,255,.13)"; g.beginPath(); g.arc(1010, 520, 330, 0, PI * 2); g.fill(); g.beginPath(); g.arc(1010, 520, 230, 0, PI * 2); g.fill();
    g.fillStyle = "#fff"; g.textBaseline = "alphabetic"; g.font = "600 46px Figtree,sans-serif"; g.fillText(t.tipo || "Bono de regalo", 84, 126);
    const ls = String(t.lugar).split("\n"); let q = 150; const ancho = () => (g.font = q + "px Caprasimo,Georgia,serif", Math.max(...ls.map((l, i) => g.measureText(l).width))); while (q > 60 && ancho() > (ls.length > 1 ? 640 : 1100)) q -= 4; ls.forEach((l, i) => g.fillText(l, 80, 300 + i * q * 1.02));
    g.font = "600 46px Figtree,sans-serif"; g.fillText("Para " + o.nombre, 84, t.valor ? 640 : 706); if (t.valor) { g.font = "72px Caprasimo,Georgia,serif"; g.fillText(t.valor, 82, 722); } x.needsUpdate = true;
  };
  pinta(); document.fonts?.load("80px Caprasimo").then(() => document.fonts.load("600 46px Figtree")).then(pinta).catch(() => { }); return x;
}
function cosa(r, tam) {
  const g = pz(p => COSAS[r.cosa](p, r)).malla(tam); if (r.cosa === "saltarin") { const n = pz(p => muneco(p, { ...JUEGO.personas[r.id], s: .56 })).malla(1); g.add(n); g.userData.salta = t => { const k = Math.abs(Math.sin(t * 3.1)); n.position.y = .52 + k * .62; n.scale.y = .9 + Math.min(1, k * 3) * .1; n.rotation.y = Math.sin(t * 1.55) * .5; }; g.userData.salta(.5); }
  if (r.cosa !== "tarjeta") return g;
  const e = new T.ShapeGeometry(FORMA_TARJETA, 8), a = e.attributes.position, u = e.attributes.uv; for (let i = 0; i < a.count; i++) u.setXY(i, (a.getX(i) + 1.6) / 3.2, (a.getY(i) + 1) / 2);
  const m = new T.Mesh(e, new T.MeshStandardMaterial({ map: impresa(r), roughness: .38 })); m.position.set(0, 1.06, .065); g.add(m); return g;
}
const COSAS = {
  corazon(p, r) { p.cil("#fff3dc", .7, .8, .14, { n: 28 }); corazon(p, r.color || "#e8405f", 1, { y: 1.25 }); [[-1.1, 1.9], [1.15, 2], [1.25, .7]].forEach(([x, y], i) => estrella(p, "#ffe58a", .11 + i * .02, { x, y, m: "luz" })); },
  tarjeta(p, r) {
    const t = r.tarjeta; p.add(new T.ExtrudeGeometry(FORMA_TARJETA, { depth: .1, bevelEnabled: false, curveSegments: 8 }), t.color[1], { y: 1.06, z: -.04 }).caja("#ffcf5a", 2.6, .1, .02, { y: 1.5, z: -.055, m: "oro" });
    p.en({ x: .92, y: .18, z: .42, s: .6 }, () => (MOTIVO[t.dibujo] || MOTIVO.paquete)(p)); [[-1.45, 2.2], [1.5, 2.15], [1.75, .5]].forEach(([x, y], i) => estrella(p, "#ffe58a", .1 + i * .02, { x, y, z: .15, m: "luz" }));
  },
  chaqueta(p, r) {
    const c = r.color, os = "#" + new T.Color(c).multiplyScalar(.8).getHexString(), forro = "#fff6e2", raya = "#6f5a3e", m = "cuero";
    p.en({ y: .2 }, () => {
      p.add(new T.CylinderGeometry(.62, .58, 1.5, 32, 6).translate(0, .85, 0), c, { sz: .58, m }).esf(c, .62, { y: 1.6, sy: .42, sz: .58, m, n: 24 });
      // abierta: se ve el forro de rayas
      p.caja(forro, .36, 1.5, .03, { y: .11, z: .352 }); for (let i = -3; i <= 3; i++) p.caja(raya, .017, 1.5, .02, { x: i * .05, y: .11, z: .362 });
      [-1, 1].forEach(l => {
        p.esf(c, .235, { x: l * .57, y: 1.55, m }); barra(p, c, V(l * .82, .25, .06), V(l * .6, 1.55, 0), .15, { r2: .23, n: 18, m }); p.cil(os, .16, .155, .16, { x: l * .845, y: .13, z: .065, rz: l * .16, m });
        p.caja(c, .1, 1.05, .07, { x: l * .215, y: .1, z: .345, ry: l * .25, m }).caja(os, .012, 1.05, .015, { x: l * .19, y: .1, z: .388 });
        // solapa volteada, también con rayas
        p.en({ x: l * .235, y: 1.13, z: .4, rz: l * -.24, rx: -.1, ry: l * .22 }, () => { p.caja(forro, .25, .62, .04); for (let i = -2; i <= 2; i++) p.caja(raya, .016, .62, .012, { x: i * .048, z: .02 }); });
        p.caja(os, .3, .035, .03, { x: l * .42, y: .6, z: .325, ry: l * .4, rz: l * .2, m }).esf("#8a6b43", .03, { x: l * .42, y: .56, z: .345 });
      });
      p.aro(c, .25, .1, { y: 1.86, rx: PI / 2 - .25, m, n: 24 }).cil(os, .595, .595, .13, { y: .1, sz: .585, n: 32, m }).caja(forro, .34, .14, .03, { y: .1, z: .37 }); [.35, .62, .89].forEach(y => p.cil("#8a6b43", .035, .035, .03, { x: .215, y, z: .385, rx: PI / 2, n: 14 }));
    });
    p.aro("#c0c6d8", .13, .024, { y: 2.5, arco: PI * 1.25, rz: -.5 * PI, m: "plata" }).cil("#c0c6d8", .024, .024, .42, { y: 1.96, m: "plata", n: 8 });
  },
  aretes(p, r) {
    p.caja("#5b2146", 1.9, .35, 1.2, { y: 0 }).caja("#7d2f60", 1.74, .06, 1.04, { y: .33 }).en({ y: .38, z: -.56, rx: -.35 }, () => p.caja("#5b2146", 1.9, 1.35, .14).caja("#7d2f60", 1.74, 1.19, .04, { y: .08, z: .08 }));
    [-1, 1].forEach(l => {
      if (r.variante === "olas") { // aretes ondulados
        const pts = [...Array(90)].map((_, i) => { const a = i / 90 * PI * 2, q = .37 + .042 * Math.sin(a * 9); return V(Math.cos(a) * q, Math.sin(a) * q, .035 * Math.cos(a * 9)); });
        p.en({ x: l * .44, y: .98, z: .1, ry: l * .3 }, () => p.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 180, .058, 12, true), "#ffd35c", { m: "oro" }).esf("#ffd35c", .07, { y: .41, m: "oro" }));
      } else p.en({ x: l * .42, y: .86, z: .12, ry: l * .3 }, () => { // aros de oro y plata intercalados
        const n = 12; for (let i = 0; i < n; i++) p.aro("#fff", .27, .066, { arco: PI * 2 / n + .01, rz: i / n * PI * 2, k: 14, n: 6, m: i % 2 ? "plata" : "oro" }); p.esf("#ffd35c", .06, { y: .32, m: "oro" });
      });
    });
  },
  saltarin(p) { // cama elástica con malla; el niño que salta se agrega en cosa()
    const C = ["#ff5b5b", "#ffd35c", "#4fd6a7", "#5bb8ff", "#ff8fd0", "#a98bff"], r = 1.12;
    for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .52, x = Math.cos(a), z = Math.sin(a); p.cil("#8a90b5", .05, .05, .5, { x: x * r, z: z * r, n: 8 }).cil("#f3f4ff", .035, .035, 1.35, { x: x * (r + .05), z: z * (r + .05), y: .5, n: 8 }).esf(C[i], .085, { x: x * (r + .05), y: 1.9, z: z * (r + .05), n: 12 }); }
    p.cil("#2c2745", 1.02, 1.02, .05, { y: .47, n: 44 }).aro("#ffffff", .5, .018, { y: .53, rx: PI / 2, n: 36 });
    for (let i = 0; i < 6; i++) p.aro(C[i], r, .115, { y: .52, rx: PI / 2, rz: i * PI / 3, arco: PI / 3, n: 12 }); [.95, 1.4, 1.84].forEach(y => p.aro("#dfe4ff", r + .05, .014, { y, rx: PI / 2, n: 44 }));
    [["#ffe58a", .13, -.95, 2.25, .2], ["#ff8fd0", .1, .98, 2.35, .1], ["#5fe0e0", .09, .62, 2.62, -.1]].forEach(([c, s, x, y, z]) => estrella(p, c, s, { x, y, z, m: "luz" }));
  }
};
function estrella(p, c, r, o = {}) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, q = i % 2 ? r * .45 : r; pts.push(new T.Vector2(Math.cos(a) * q, Math.sin(a) * q)); }
  return p.add(new T.ExtrudeGeometry(new T.Shape(pts), { depth: r * .25, bevelSize: r * .1, bevelThickness: r * .12, bevelSegments: 1 }).translate(0, 0, -r * .12), c, o);
}
function corazon(p, c, r, o = {}) {
  const pts = []; for (let i = 0; i < 28; i++) { const t = i / 28 * PI * 2; pts.push(new T.Vector2(.062 * r * 16 * Math.sin(t) ** 3, .062 * r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)))); }
  return p.add(new T.ExtrudeGeometry(new T.Shape(pts), { depth: r * .3, bevelSize: r * .12, bevelThickness: r * .14, bevelSegments: 3 }).translate(0, 0, -r * .15), c, o);
}
function arbolGrande(p, luces = true) {
  p.cil("#7a4b35", .35, .45, 1, { n: 9 }).cil("#b03a4a", 1.5, 1.7, .12, { n: 24 });
  CONOS.forEach(([r, h, y], i) => p.cono(["#1f7a55", "#278a60", "#2f986a", "#37a673"][i], r, h, { y, n: 14, plano: 1 }));
  if (luces) for (let i = 0; i < 74; i++) { const [x, y, z] = enArbol(i / 74); p.foco(FIESTA[i % 5], .085, x, y, z); }
  return p;
}
const CONOS = [[2.3, 2.5, .8], [1.9, 2.3, 2.1], [1.45, 2.1, 3.4], [1, 1.9, 4.6]];
const enArbol = t => { const y = .95 + t * 5.2, a = t * 38, r = .04 + Math.max(...CONOS.map(([q, h, b]) => y >= b && y <= b + h ? q * (1 - (y - b) / h) : 0)); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
const DULCES = {
  bunuelo(p) { p.cil("#fff", .75, .6, .1, { n: 24 }); [[-.33, 0, .3], [.33, 0, .3], [0, 0, -.32], [0, .5, .06]].forEach(([x, y, z]) => p.roca("#d98a35", .36, { x, y: .42 + y, z, d: 2 })); },
  farol(p) { p.cil("#ff5b5b", .5, .32, .95, { n: 6, y: .3, m: "luz" }).cil("#ffd35c", .53, .5, .14, { n: 6, y: 1.12 }).cil("#ffd35c", .36, .32, .12, { n: 6, y: .22 }).cono("#d92b36", .58, .4, { y: 1.25, n: 6 }).aro("#ffd35c", .13, .03, { y: 1.76 }); },
  vela(p) { p.cil("#7a4fc0", .6, .5, .14, { n: 24 }).cil("#fff4e0", .27, .3, 1, { y: .14 }).esf("#ff9a2e", .15, { y: 1.35, sy: 1.8, m: "luz" }).esf("#fff2b0", .07, { y: 1.3, sy: 1.8, z: .1, m: "luz" }); },
  estrella(p) { estrella(p, "#ffc93d", .75, { y: .9 }); },
  pandereta(p) { p.en({ y: .9, rx: .25 }, () => { p.aro("#e8404a", .68, .13, { n: 36 }).cil("#fff4e0", .62, .62, .04, { rx: PI / 2, n: 30 }); for (let i = 0; i < 8; i++) p.esf("#ffd35c", .12, { x: Math.cos(i * PI / 4) * .8, y: Math.sin(i * PI / 4) * .8, sz: .6 }); }); },
  natilla(p) { p.cil("#5bb8ff", .8, .6, .1, { n: 24 }).cil("#f6d58a", .5, .62, .55, { y: .1, n: 28 }).cil("#ffeab8", .46, .5, .06, { y: .65, n: 28 }); [[0, 0], [.2, .12], [-.2, .1], [.05, -.22], [-.12, -.12]].forEach(([x, z]) => p.esf("#a5562a", .05, { x, y: .73, z, n: 8 })); barra(p, "#8f4a25", V(-.25, .75, .2), V(.35, .85, -.1), .05); }
};
/* ---------- Dibujos de las tarjetas de regalo ---------- */
const MOTIVO = {
  ajiaco(p) { p.en({ y: .3 }, () => { p.cil("#7a3b22", .92, .55, .5, { n: 30 }).cil("#f3d27a", .82, .82, .03, { y: .47, n: 30 }).aro("#5f2c18", .88, .06, { y: .5, rx: PI / 2, n: 30 }); p.en({ x: -.25, y: .6, z: .1, rz: PI / 2 - .3, ry: .3 }, () => { p.cil("#ffd35c", .17, .17, .62, { y: -.3 }); for (let i = 0; i < 40; i++) p.esf("#ffc02e", .045, { x: Math.cos(i * 1.05) * .165, y: -.27 + (i / 6 | 0) * .09, z: Math.sin(i * 1.05) * .165, n: 6 }); }); p.esf("#fff3dc", .15, { x: .36, y: .5, z: .28, sy: .5 }).esf("#8fbf5a", .24, { x: .42, y: .56, z: -.22, sx: .75, sy: .7 }).esf("#d9e88f", .19, { x: .4, y: .62, z: -.18, sx: .75, sy: .7 }); [[0, .45], [.15, .1], [-.5, .35], [.1, -.4]].forEach(([x, z]) => p.esf("#3f8f4a", .05, { x, y: .52, z, sy: .5, n: 8 })); }); },
  paquete(p) { p.en({ y: .2, ry: -.4 }, () => { p.caja("#c98b56", 1.35, 1.05, 1.1).caja("#e0b07a", .24, 1.06, 1.12).caja("#a86f3f", 1.36, .015, .03, { y: 1.05 }).caja("#fff", .42, .3, .02, { x: .4, y: .22, z: .55 }); [.3, .37, .45, .5].forEach((x, i) => p.caja("#2a1630", .025, .13, .02, { x: x - .02 + i * .01, y: .3, z: .562 })); p.aro("#ffb02e", .3, .05, { x: -.38, y: .62, z: .56, arco: PI * .8, rz: PI * 1.1, n: 16 }); }); },
  camisa(p) { p.en({ y: .1 }, () => { p.caja("#ffffff", 1.35, 1.5, .28, { y: .1 }).caja("#e4e9f6", .05, 1.35, .03, { y: .1, z: .145 }); [-1, 1].forEach(l => p.caja("#f3f6ff", .42, .24, .1, { x: l * .24, y: 1.45, z: .14, rz: l * -.45 }).caja("#d8def0", .36, .03, .02, { x: l * .42, y: 1.0, z: .15 })); p.add(new T.CylinderGeometry(.1, .15, .16, 4).rotateY(PI / 4), "#c9222e", { y: 1.38, z: .22, sz: .6 }).add(new T.CylinderGeometry(.09, .2, .85, 4).rotateY(PI / 4), "#d92b36", { y: .88, z: .2, sz: .35 }).add(new T.ConeGeometry(.2, .2, 4).rotateX(PI).rotateY(PI / 4), "#d92b36", { y: .36, z: .2, sz: .35 }); }); },
  zapato(p) { p.en({ y: .3, ry: -.35 }, () => { p.caja("#2a1a14", 1.7, .12, .58).caja("#2a1a14", .45, .2, .56, { x: -.6, y: -.12 }).esf("#9a5a34", .32, { x: .48, y: .22, sx: 1.35, sy: .75, sz: .9, n: 20 }).esf("#9a5a34", .32, { x: -.45, y: .34, sx: 1.35, sy: 1.15, sz: .88, n: 20 }).caja("#9a5a34", .8, .34, .5, { y: .1 }).cil("#5a2f1c", .26, .28, .12, { x: -.45, y: .62, sx: 1.25 }).caja("#7a4426", .5, .05, .3, { x: .12, y: .5, rz: -.42 }); [0, 1, 2].forEach(i => p.caja("#fff3dc", .04, .03, .34, { x: -.02 + i * .14, y: .58 - i * .065, rz: -.42 })); }); },
  aromas(p) { p.en({ y: .12 }, () => { // difusor de varitas, vela y flor de loto
    p.cil("#c98a3c", .36, .42, .72, { x: -.42, n: 26 }).cil("#fff6e4", .37, .425, .34, { x: -.42, y: .16, n: 26 }).cil("#c98a3c", .15, .32, .16, { x: -.42, y: .72, n: 22 }).cil("#6b4426", .16, .16, .12, { x: -.42, y: .87, n: 18 }); [[-.34, .5], [-.12, .62], [.12, .6], [.34, .48]].forEach(([x, h]) => barra(p, "#e9cf9c", V(-.42, .95, 0), V(-.42 + x, 1.1 + h, .04), .022, { n: 6 }));
    p.cil("#fff6e4", .24, .24, .44, { x: .42, z: -.1, n: 22 }).cil("#e2c08d", .245, .245, .1, { x: .42, y: .05, z: -.1, n: 22 }).foco("#ffb84d", .08, .42, .56, -.1);
    p.en({ x: .3, y: .04, z: .42, s: 1.15 }, () => { for (let f = 0; f < 3; f++) for (let i = 0; i < 8; i++) p.en({ ry: i * PI / 4 + f * .39 }, () => p.esf(["#ff8fb6", "#ffb3cd", "#ffdbe7"][f], .26, { z: .26 - f * .08, y: .08 + f * .09, sx: .5, sy: .3, sz: 1.1, rx: -.5 - f * .35, n: 12 })); p.esf("#ffd35c", .1, { y: .26 }); });
  }); },
  ropa(p) { p.en({ y: .05 }, () => { // perchero con vestido, blusa y pantalón
    [-1, 1].forEach(l => p.cil("#ffe2a8", .035, .035, 1.85, { x: l * .98, m: "oro", n: 10 }).cil("#ffe2a8", .16, .19, .05, { x: l * .98, m: "oro", n: 16 })); p.cil("#ffe2a8", .035, .035, 1.96, { x: .98, y: 1.84, rz: PI / 2, m: "oro", n: 10 });
    const gancho = (x, f) => p.en({ x, y: 1.52, ry: .32 }, () => { p.aro("#f7efe6", .08, .018, { y: .24, arco: PI * 1.3, rz: -.5, n: 14 }); [-1, 1].forEach(l => barra(p, "#f7efe6", V(0, .16, 0), V(l * .27, .02, 0), .022)); f(); });
    gancho(-.6, () => { p.add(new T.CylinderGeometry(.17, .2, .5, 22).translate(0, -.25, 0), "#ffd35c", { sz: .5 }).add(new T.CylinderGeometry(.2, .43, .78, 24).translate(0, -.88, 0), "#ffd35c", { sz: .5 }).cil("#fff", .205, .205, .07, { y: -.53, sz: .55, n: 22 }); [-1, 1].forEach(l => p.esf("#ffd35c", .11, { x: l * .19, y: -.05 })); });
    gancho(.02, () => { p.add(new T.CylinderGeometry(.25, .29, .78, 24).translate(0, -.4, 0), "#fff6ee", { sz: .5 }); [-1, 1].forEach(l => barra(p, "#fff6ee", V(l * .23, -.06, 0), V(l * .38, -.5, .04), .085, { r2: .1, n: 12 })); [-.18, -.34, -.5, -.66].forEach(y => p.esf("#7d2348", .026, { y, z: .15, n: 8 })); });
    gancho(.62, () => { p.caja("#8ec5f0", .44, .16, .2, { y: -.16 }); [-1, 1].forEach(l => p.cil("#8ec5f0", .115, .1, 1.05, { x: l * .115, y: -1.18, n: 14 })); });
  }); },
  deporte(p) { p.en({ y: .16 }, () => { // tenis para correr y balón
    p.en({ x: -.62, y: .92, z: -.35 }, () => { p.esf("#ff8a3c", .5, { n: 26 }); [0, PI / 2].forEach(r => p.aro("#3a2430", .5, .018, { ry: r, n: 34 })); p.aro("#3a2430", .5, .018, { rx: PI / 2, n: 34 }); });
    p.en({ x: .1, ry: -.32 }, () => { p.caja("#ffffff", 1.62, .15, .54).esf("#ffffff", .28, { x: .8, y: .1, sy: .62, sz: .96, n: 18 }).caja("#4fe0c0", 1.5, .06, .55, { y: .13 }); p.esf("#4fe0c0", .3, { x: .56, y: .3, sx: 1.35, sy: .72, sz: .86, n: 20 }).esf("#28b9a0", .33, { x: -.42, y: .44, sx: 1.2, sy: 1.12, sz: .78, n: 20 }).caja("#4fe0c0", .82, .32, .46, { x: .08, y: .17 }).cil("#1c2f8f", .22, .25, .12, { x: -.42, y: .72, sx: 1.25, n: 20 }); p.caja("#ffffff", .5, .05, .3, { x: .16, y: .52, rz: -.42 }); [0, 1, 2, 3].forEach(i => p.caja("#ff8a3c", .04, .035, .34, { x: 0 + i * .12, y: .6 - i * .055, rz: -.42 })); [-1, 1].forEach(l => barra(p, "#ffffff", V(-.42, .28, l * .245), V(.08, .46, l * .225), .035)); });
  }); }
};
