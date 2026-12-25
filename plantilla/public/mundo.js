"use strict";
/* El mundo: una calle en pedazos (uno por lugar), cámara, regalos, revelaciones y el final. Todo sale de juego.js. */
{
  const $ = s => document.querySelector(s), F = JUEGO, TX = F.textos, TODOS = Object.keys(F.personas), IDS = TODOS.filter(i => !F.personas[i].sinRegalo), TOTAL = IDS.length, CASAS = F.lugares.flatMap(l => Object.keys(F.casas).filter(c => F.casas[c].lugar === l.id));
  const calma = matchMedia("(prefers-reduced-motion:reduce)").matches, PRUEBA = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const falla = t => { $("#falla").hidden = false; $("#falla").textContent = t; };
  let ren;
  try { ren = new T.WebGLRenderer({ canvas: $("#lienzo"), antialias: true, powerPreference: "high-performance" }); } catch (e) { falla("Este navegador no puede mostrar el juego en 3D. Prueba con Chrome o Safari actualizado."); throw e; }
  ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;

  /* ---- quién soy y quién ya abrió (lo sabe el servidor) ---- */
  const caja = { lee(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }, pone(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (_) { } } };
  let yo = null, abiertos = new Set(), Rg = {};
  const quien = id => F.personas[id], nom = id => quien(id)?.nombre || "", libre = () => !!yo && (!IDS.includes(yo) || abiertos.has(yo)), veo = id => abiertos.has(id) && !!Rg[id];
  const lista = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + (/^h?i/i.test(l[l.length - 1]) ? " e " : " y ") + l[l.length - 1];
  // guarda lo que dijo el servidor y devuelve los que abrieron desde la última vez
  function aplica(j) {
    const nuevos = IDS.filter(i => j.abiertos[i] && !abiertos.has(i)), antes = TODOS.filter(veo); abiertos = new Set(IDS.filter(i => j.abiertos[i])); Rg = {}; for (const i in j.regalos) if (IDS.includes(i)) Rg[i] = { ...j.regalos[i], id: i };
    IDS.forEach(i => { if (antes.includes(i) !== veo(i)) { poneFigura(i); ponRegalo(i); } else G[i].marca(); }); return nuevos;
  }

  /* ---- ambiente común ---- */
  const cielo = (a, b, c, d) => new T.Mesh(new T.SphereGeometry(420, 24, 24), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(a) }, b: { value: new T.Color(b) }, c: { value: new T.Color(c) }, d: { value: new T.Color(d) } },
    vertexShader: "varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 v;uniform vec3 a,b,c,d;void main(){float y=normalize(v).y;vec3 k=mix(d,c,smoothstep(-.12,.1,y));k=mix(k,b,smoothstep(.04,.36,y));k=mix(k,a,smoothstep(.28,.85,y));gl_FragColor=vec4(k,1.);}"
  }));
  const HOR = "#f6a98c";
  function escena(op = {}) {
    const s = new T.Scene(), c = op.cielo || ["#1d1746", "#5d2f78", "#d9647f", "#ffb48a"]; s.fog = new T.Fog(new T.Color(op.niebla || HOR), 60, 260);
    s.userData.cielo = cielo(...c); s.add(s.userData.cielo);
    const h = new T.HemisphereLight(lin("#cbbcff"), lin("#ffab8f"), .82), d = new T.DirectionalLight(lin("#ffe0b8"), .95); s.add(h, d, d.target);
    d.position.set(-14, 22, 18); d.castShadow = true; d.shadow.mapSize.set(op.sombra || 1024, op.sombra || 1024); const q = op.area || 12; Object.assign(d.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 90 }); d.shadow.bias = -.0012; d.shadow.normalBias = .03;
    s.userData.luces = [h, d]; return s;
  }
  (() => { // reflejos para el oro
    const s = new T.Scene(), m = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }); s.add(new T.Mesh(new T.SphereGeometry(20), m("#7a4a5c", .8)));
    [["#fff3dc", 7, 6, 9, 5], ["#ffb48a", 3, -9, 2, 6], ["#cbbcff", 3, 9, 3, -5], ["#ffffff", 5, 0, 12, 0]].forEach(([c, i, x, y, z]) => { const p = new T.Mesh(new T.PlaneGeometry(7, 7), m(c, i)); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); });
    const g = new T.PMREMGenerator(ren), e = g.fromScene(s, .03).texture; MAT.oro.envMap = e; MAT.plata.envMap = e; MAT.cuero.envMap = e; MAT.cuero.envMapIntensity = .35;
  })();

  /* ---- chispas y confeti ---- */
  class Chispas {
    constructor(s, n, o = {}) {
      this.n = n; this.i = 0; this.o = o; this.v = [...Array(n)].map(() => ({ x: 0, y: 0, z: 0, l: 0 })); const g = this.g = new T.BufferGeometry(); this.p = new Float32Array(n * 3).fill(999); this.c = new Float32Array(n * 3); this.k = new Float32Array(n * 3);
      g.setAttribute("position", new T.BufferAttribute(this.p, 3)); g.setAttribute("color", new T.BufferAttribute(this.c, 3));
      const m = new T.Points(g, new T.PointsMaterial({ size: o.tam || .3, map: o.papel ? texPapel : texHalo, vertexColors: true, transparent: true, depthWrite: false, fog: false, alphaTest: o.papel ? .4 : 0, blending: o.papel ? T.NormalBlending : T.AdditiveBlending })); m.frustumCulled = false; s.add(m);
    }
    tira(p, cols, n, f = 4, dur = 1.4) {
      for (let q = 0; q < n; q++) {
        const i = this.i = (this.i + 1) % this.n, a = Math.random() * PI * 2, y = Math.random() * 2 - 1, r = Math.sqrt(1 - y * y), w = f * (.45 + Math.random() * .55), c = lin(cols[q % cols.length]);
        this.p.set([p.x, p.y, p.z], i * 3); this.k.set([c.r, c.g, c.b], i * 3); Object.assign(this.v[i], { x: Math.cos(a) * r * w, y: y * w + f * (this.o.sube ?? .5), z: Math.sin(a) * r * w, l: dur * (.6 + Math.random() * .6), m: dur });
      }
    }
    update(dt) {
      const gr = this.o.g ?? 7; this.v.forEach((v, i) => { if (v.l <= 0) return; v.l -= dt; const j = i * 3; if (v.l <= 0) { this.p[j + 1] = 9999; return; } v.y -= gr * dt; v.x *= 1 - dt * .9; v.z *= 1 - dt * .9; this.p[j] += v.x * dt; this.p[j + 1] += v.y * dt; this.p[j + 2] += v.z * dt; const f = this.o.papel ? 1 : Math.min(1, v.l * 1.6); for (let q = 0; q < 3; q++) this.c[j + q] = this.k[j + q] * f; });
      this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
    }
  }

  /* ---- animaciones con promesa ---- */
  const anims = new Set(), curva = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, elastico = t => t === 0 ? 0 : t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * 2.09) + 1;
  const anima = (d, fn, e = curva) => new Promise(r => anims.add({ t: 0, d, fn, e, r })), espera = s => anima(s, () => { });

  /* ---- fotos de modelos (cartas, retrato) ---- */
  const cache = new Map();
  function foto(fn, o = {}) {
    if (cache.has(fn)) return cache.get(fn);
    const t = o.t || 256, s = new T.Scene(), c = new T.PerspectiveCamera(28, 1, .1, 60), rt = new T.WebGLRenderTarget(t * 2, t * 2); rt.texture.encoding = T.sRGBEncoding;
    s.add(new T.HemisphereLight(lin("#fff"), lin("#ffc9a8"), .95)); const l = new T.DirectionalLight(lin("#fff0d8"), .8); l.position.set(-3, 6, 6); s.add(l, pz(fn).malla(o.fondo ? .5 : .01));
    const y = o.mira ?? .88, d = o.d || 5; c.position.set(o.d ? 0 : 1.2, y + (o.d ? .3 : 1.4), d); c.lookAt(0, y, 0);
    ren.setRenderTarget(rt); ren.setClearColor(0, 0); ren.clear(); ren.render(s, c); const b = new Uint8Array(t * t * 16); ren.readRenderTargetPixels(rt, 0, 0, t * 2, t * 2, b); ren.setRenderTarget(null); rt.dispose();
    const a = document.createElement("canvas"); a.width = a.height = t * 2; const g = a.getContext("2d"), im = g.createImageData(t * 2, t * 2), W = t * 8; for (let i = 0; i < t * 2; i++) im.data.set(b.subarray((t * 2 - 1 - i) * W, (t * 2 - i) * W), i * W); g.putImageData(im, 0, 0);
    const z = document.createElement("canvas"); z.width = z.height = t; const q = z.getContext("2d"); if (o.fondo) { const gr = q.createLinearGradient(0, 0, 0, t); o.fondo.forEach((k, i) => gr.addColorStop(i / (o.fondo.length - 1), k)); q.fillStyle = gr; q.fillRect(0, 0, t, t); }
    q.imageSmoothingQuality = "high"; q.drawImage(a, 0, 0, t, t); const u = z.toDataURL(); cache.set(fn, u); return u;
  }

  /* ================= MUNDO ================= */
  const mundo = escena({ sombra: 2048, area: 31 }), cam = new T.PerspectiveCamera(34, 1, .5, 900);
  const estrellas = puntos([...Array(420)].map(() => { const a = azar(PI * 2), y = azar(.16, 1), r = Math.sqrt(1 - y * y) * 380; return [V(Math.cos(a) * r, y * 380, Math.sin(a) * r), ["#ffffff", "#ffe9c0", "#cfd8ff"][azar(3) | 0]]; }), 4.2, .9); mundo.add(estrellas);
  const nubes = pz(p => { for (let i = 0; i < 120; i++) { const a = azar(PI * 2), r = 20 + azar() ** .6 * 150, x = Math.cos(a) * r, z = Math.sin(a) * r, s = azar(3, 7.5) * (1 + r / 160); for (let k = 0; k < 3; k++) p.esf(["#ffd6c6", "#f7b8b6", "#e59cad"][azar(3) | 0], s * azar(.5, 1), { x: x + (k - 1) * s * .9, y: -17 - azar(4) + (k === 1 ? s * .2 : 0), z: z + azar(-2, 2), sx: 1.5, sy: .55, n: 9 }); } }).malla(); nubes.children.forEach(m => m.castShadow = m.receiveShadow = false); mundo.add(nubes);

  // cada lugar es un pedazo de calle; el ancho depende de cuántas casas tiene
  const LARGO = 9.5, LUG = {}; F.lugares.forEach((l, i) => {
    const cs = Object.keys(F.casas).filter(c => F.casas[c].lugar === l.id), n = cs.length, uno = n < 2, ancho = Math.max(13, LARGO * n), hito = HITOS[l.monumento] ? l.monumento : "", paisaje = l.paisaje || "montana";
    const casas = cs.map((id, k) => { const o = F.casas[id], dx = (k - (n - 1) / 2) * LARGO; o.dx = dx; return { id, dx, cx: uno && (hito || paisaje === "playa") && hito !== "iglesia_cerro" ? -3.1 : dx, estilo: o.estilo || CASA_DE[paisaje] || "clasica", color: o.color || COLOR_CASA[(i + k) % COLOR_CASA.length] }; });
    const hitoX = hito === "iglesia_cerro" ? 0 : uno ? 3.7 : n % 2 ? LARGO / 2 : 0; LUG[l.id] = { ...l, i, n, ancho, uno, hito, hitoX, paisaje, casas, luces: l.luces, piscina: paisaje === "playa" && uno && !hito, alto: hito || paisaje === "ciudad" ? 9.6 : 6.6 };
  });
  const LS = Object.values(LUG), MEDIO = (LS.length - 1) / 2, CUADRA = LS.reduce((s, l) => s + l.ancho, 0) / 2, MAYOR = Math.max(...LS.map(l => l.ancho)) / 2; { let x = -CUADRA; LS.forEach(l => { l.cx = x + l.ancho / 2; x += l.ancho; l.fin = x; l.lado = l.i - MEDIO; }); }
  const UNIONES = LS.slice(0, -1).map(l => l.fin);
  // dónde se para cada quien frente a su casa: [x, z]
  const PUESTOS = [[], [[0, 1.25]], [[-2, 1.25], [1.7, 1.3]], [[-2, 1.25], [1.7, 1.3], [-.2, 4.1]], [[-2, 1.25], [1.7, 1.3], [-1.9, 4.1], [1.7, 4.2]], [[-3.2, 1.25], [0, 1.3], [3.2, 1.25], [-1.8, 4.1], [1.6, 4.2]], [[-3.2, 1.25], [0, 1.3], [3.2, 1.25], [-3.1, 4.1], [0, 4.2], [3.1, 4.1]]], LUGAR = {};
  CASAS.forEach(c => { const g = TODOS.filter(i => F.personas[i].casa === c), q = PUESTOS[Math.min(6, g.length)]; g.forEach((id, k) => LUGAR[id] = q[k] || [-3.6 + (k - 6) * 1.6, 5]); Object.keys(F.mascotas || {}).filter(m => F.mascotas[m].casa === c).forEach((m, k) => LUGAR[m] = [k % 2 ? -4 : 4, 4.6 - (k >> 1) * 1.3]); });
  const piso = z => z > 2.4 ? ANDEN : .05;
  const CAJAS = [["#d92b4a", "#ffd35c"], ["#1f7a5c", "#fff"], ["#ff9d3d", "#fff"], ["#2f7ad0", "#ffd35c"], ["#7a4fc0", "#5fe0b0"], ["#17a398", "#ffd35c"], ["#4a57c9", "#ffb3c7"], ["#c23b7a", "#fff"], ["#c9471f", "#ffe2a0"], ["#8a5bd0", "#ffd35c"], ["#1c8fb0", "#ff9dbd"]], COL = {}; IDS.forEach((id, i) => COL[id] = F.personas[id].caja || CAJAS[i % CAJAS.length]);
  const lugarDe = id => F.casas[F.personas[id].casa].lugar, V_ = k => "lugar:" + k; // vista de un pedazo completo
  const G = {}, islas = {}, etq = [], toca = [], gente = {};

  const etiqueta = (clase, html, pos, ver, clic, c) => { const b = document.createElement("button"); b.className = "et " + clase; b.innerHTML = html; if (c) b.style.setProperty("--c", c); b.onclick = clic; b.hidden = true; $("#etqs").append(b); const e = { b, pos, ver }; etq.push(e); return e; };
  const figura = id => pz(p => F.personas[id].bebe ? cuna(p, { s: .95, ry: .25, ropa: F.personas[id].ropa }) : muneco(p, { ...F.personas[id], ...(veo(id) ? Rg[id].viste : {}) })).malla();
  function poneFigura(id) { const g = gente[id]; if (g.children[0]) g.remove(g.children[0]); g.add(figura(id)); }

  const abreLugar = k => irA(LUG[k].n > 1 ? V_(k) : LUG[k].casas[0]?.id || V_(k));
  for (const k in LUG) {
    const c = LUG[k], g = new T.Group(); g.add(pz(p => pedazo(p, c)).malla(1.7)); mundo.add(g); islas[k] = g;
    c.et = etiqueta("ciu", `${esc(c.nombre)}<span></span>`, () => g.localToWorld(V(0, c.alto, 0)), () => modo === "mundo" && vista === "todo" && !bloqueo, () => abreLugar(k));
    if (c.n > 1) c.casas.forEach(q => etiqueta("", esc(F.casas[q.id].nombre), () => g.localToWorld(V(q.dx, 5.6, 0)), () => modo === "mundo" && vista === V_(k) && !bloqueo, () => irA(q.id)));
  }
  const retoDe = id => RETOS[F.personas[id].reto] || RETOS.parejas;
  const suelto = id => !!F.personas[id]?.sinRegalo && !!RETOS[F.personas[id].reto], casaDe = id => F.personas[id]?.casa || CASAS[0], retoSuelto = id => abrirReto(id); // sin regalo, pero con reto: cualquiera lo juega
  const toque = id => { if (veo(id)) return tarjetaDe(id); if (id === yo) return abrirReto(id); if (!libre()) { habla(gente[id], `Primero abre el tuyo, ${nom(yo)}`); return; } invita(id); };
  TODOS.forEach(id => {
    const casa = F.casas[F.personas[id].casa], isla = islas[casa.lugar], [x0, z] = LUGAR[id], x = casa.dx + x0, g = new T.Group(); g.position.set(x + .62, piso(z), z + .1); g.rotation.y = -.25;
    const d = gente[id] = new T.Group(); d.position.set(x - .62, piso(z), z); d.rotation.y = .12; isla.add(d); d.userData = { id, base: d.position.clone(), isla, frase: F.personas[id].frase || "¡Hola!" }; poneFigura(id);
    if (F.personas[id].sinRegalo) { d.position.x = d.userData.base.x = x; toca.push({ o: d, f: () => habla(d) }); if (suelto(id)) etiqueta("", `<i></i><span>${esc(nom(id))}</span>`, () => isla.localToWorld(V(x, .02, z + .75)), () => modo === "mundo" && vista === F.personas[id].casa && !bloqueo, () => retoSuelto(id), "#5dab62").pie = 1; return; }
    isla.add(g); G[id] = { g, k: F.personas[id].casa, base: g.position.clone(), t: 9 };
    const e = G[id].et = etiqueta("", `<i></i><span>${esc(nom(id))}</span>`, () => g.localToWorld(V(0, .02, .7)), () => modo === "mundo" && vista === G[id].k && !bloqueo, () => toque(id), COL[id][0]); e.pie = 1;
    G[id].marca = () => { const b = e.b; b.classList.toggle("ab", abiertos.has(id)); b.classList.toggle("mio", id === yo && !abiertos.has(id)); b.classList.toggle("no", !libre() && id !== yo); b.setAttribute("aria-label", `Regalo de ${nom(id)}: ${abiertos.has(id) ? "ya lo abrió" : "sin abrir"}`); };
    toca.push({ o: g, f: () => veo(id) ? juega(id) : toque(id) }, { o: d, f: () => habla(d) }); ponRegalo(id);
  });
  function ponRegalo(id) {
    const r = G[id]; while (r.g.children.length) r.g.remove(r.g.children[0]); r.marca();
    if (!veo(id)) { r.g.add(pz(p => cajaRegalo(p, ...COL[id])).malla(1)); return; }
    const c = cosa(Rg[id], .6); c.position.y = .14; c.scale.setScalar({ chaqueta: .62, aretes: .62, tarjeta: .52, saltarin: .58, corazon: .6 }[Rg[id].cosa] || .6); r.g.add(pz(p => p.cil("#fff3dc", .62, .7, .14, { n: 24 })).malla(1), c);
  }
  for (const q in F.mascotas || {}) { const o = F.mascotas[q], c = F.casas[o.casa], [x, z] = LUGAR[q], d = new T.Group(), gt = /^gato/.test(o.tipo); d.position.set(c.dx + x, ANDEN, z); d.rotation.y = x > 0 ? -.4 : .4; d.add(pz(p => gt ? gato(p, o.tipo === "gato negro") : perro(p, o.tipo, { color: o.color })).malla()); islas[c.lugar].add(d); d.userData = { id: q, base: d.position.clone(), isla: islas[c.lugar], frase: o.frase || (gt ? "¡Miau!" : "¡Guau!"), perro: 1 }; gente[q] = d; toca.push({ o: d, f: () => { habla(d); gt ? Son.barrido(720, 390, .4, .12) : Son.guau(o.tipo === "negro"); } }); }
  // manecillas de cada torre de reloj, con la hora real de ese lugar
  LS.filter(l => l.hito === "torre_reloj").forEach(l => { const s = .82; l.manos = [0, 1, 2, 3].map(k => { const g = new T.Group(); g.position.set(l.hitoX, 6.72 * s, -5.2); g.scale.setScalar(s); g.rotation.y = k * PI / 2; const h = pz(p => p.caja("#2a1c4a", .09, .38, .03)).malla(), m = pz(p => p.caja("#2a1c4a", .06, .56, .03)).malla(); h.position.z = 1.03; m.position.z = 1.06; g.add(h, m); islas[l.id].add(g); return [h, m]; }); });
  // nieve donde el paisaje es "nieve" (o el lugar tiene nieva: true)
  const nieves = LS.filter(l => l.nieva ?? l.paisaje === "nieve").map(l => { const h = l.ancho / 2 - .2, m = puntos([...Array(l.ancho * 20 | 0)].map(() => [V(azar(-h, h), azar(12), azar(ATRAS, FRENTE)), "#ffffff"]), .22, .95); islas[l.id].add(m); return { m, h }; });
  // delfín en las piscinas de la playa
  const delfines = LS.filter(l => l.piscina).map(l => { const d = pz(p => { p.esf("#5f8fd6", .32, { sx: 2.3 }).esf("#dfeaff", .27, { sx: 2.1, y: -.09 }).cono("#4a78c0", .15, .4, { y: .22, rz: .5 }).esf("#5f8fd6", .11, { x: .78, y: -.03, sx: 1.7 }).esf("#4a78c0", .2, { x: -.85, sy: .25, sz: 1.7 }); [-1, 1].forEach(l => p.esf("#2a1630", .04, { x: .5, y: .07, z: l * .25, n: 8 })); p.aro("#fff", .15, .04, { x: .35, y: .26, rx: PI / 2 }).cono("#e03a44", .15, .3, { x: .35, y: .27 }); }).malla(); islas[l.id].add(d); return d; });
  // hilos de luz entre las ciudades
  const arcos = LS.slice(1).map((l, i) => [l.id, LS[i].id]).map(([a, b]) => { const m = puntos([...Array(34)].map(() => [V(), "#ffd35c"]), 1.1, .9); mundo.add(m); return { a, b, m }; });
  const finA = V(), finB = V(), sube = (a, b, t, h, o = V()) => { o.lerpVectors(a, b, t); o.y += Math.sin(t * PI) * h; return o; };
  // costura dorada donde se une la calle
  const costura = puntos(UNIONES.flatMap(x => [...Array(44)].map((_, i) => [V(x, .2, ATRAS + (i + .5) / 44 * (FRENTE - ATRAS)), "#ffd35c"])), 1.3, 0); mundo.add(costura);
  const arboles = UNIONES.map(x => { const a = pz(p => { if (!NAV) return void ramoGlobos(p); arbolGrande(p); estrella(p, "#ffe27a", .75, { y: 6.95, m: "luz" }); }).malla(.7), b = puntos([[V(0, 6.95, .2), "#ffe27a"]], 8, .9); a.add(b); a.userData.b = b; a.position.set(x, .05, -3.2); a.visible = false; a.scale.setScalar(.001); mundo.add(a); return a; });
  // el transporte de cada ciudad; al final pasa por toda la cuadra
  const coches = {};
  for (const l of LS) { const k = l.id, otro = LS[(l.i + 1) % LS.length].nombre, tipo = COCHES[l.transporte] ? l.transporte : COCHE_DE[l.paisaje] || "bus", g = coches[k] = new T.Group(); g.add(pz(COCHES[tipo]).malla(.9)); g.position.set(l.i % 2 ? 1.6 : -1.6, .05, l.i % 2 ? .1 : -.55);
    if (tipo !== "carro") { const b = tipo === "articulado", e = letrero(otro.toUpperCase(), b ? 1.5 : 1.7, b ? .26 : .27, "#1a1626", "#ffc93d"); e.position.set(b ? -1.05 : 0, b ? 1.52 : 1.31, b ? .2 : .51); g.children[0].add(e); } g.userData = { frase: tipo === "carro" ? "¡Pi pi!" : `Próxima parada: ¡${otro}!`, x: g.position.x }; islas[k].add(g); toca.push({ o: g, f: () => { habla(g); [0, .22].forEach(t => { Son.caja(392, t, .3, .14); Son.caja(494, t, .3, .14); }); } }); }
  const ronda = new T.Group(); mundo.add(ronda);
  const fuegos = new Chispas(mundo, 1100, { tam: 1.9, g: 3, sube: .1 }), confeti = new Chispas(mundo, 260, { papel: 1, tam: .28 });

  // el atardecer se vuelve medianoche a medida que las islas se acercan
  const tarde = ["#1d1746", "#5d2f78", "#d9647f", "#ffb48a", HOR].map(c => new T.Color(c)), noche = ["#080a2b", "#17184f", "#3d2a78", "#7d4590", "#5e3a80"].map(c => new T.Color(c));
  const anochece = k => { const u = mundo.userData.cielo.material.uniforms; ["a", "b", "c", "d"].forEach((q, i) => u[q].value.lerpColors(tarde[i], noche[i], k)); mundo.fog.color.lerpColors(tarde[4], noche[4], k); const [h, d] = mundo.userData.luces; h.intensity = .82 - k * .2; d.intensity = .95 - k * .32; d.color.lerpColors(lin("#ffe0b8"), lin("#d5d6ff"), k); };

  /* ---- cámara ---- */
  let tFin = 0, modo = "mundo", vista = "todo", bloqueo = true, prog = 0, final = false, baila = false, tiempo = 0, giro = 0, sacudida = 0;
  const C = { az: -.5, el: .3, r: 120, x: 0, y: 2, z: 0 }, M = { ...C }; let zoom = 1;
  let desl = 0, px = 0, py = 0, lleva = false; // lo que se ha arrastrado: casas (en la calle) o distancia (en las vistas amplias)
  const asp = () => cam.aspect, alta = () => asp() < .8, sep = () => 6.5 * (1 - prog);
  // dónde flota cada pedazo: en pantalla ancha, en fila; en celular, en escalera que se va acostando
  function lugarIsla(k, o) { const { lado: l, cx } = LUG[k], q = 1 - prog, a = alta(), s = suave(0, .5, prog), x = a ? l * 7 + (cx + l * 2.6 - l * 7) * s - l * 2.6 * suave(.5, 1, prog) : cx + l * 6.5 * q; return o.set(x, a ? l * 17.5 * q : l * l * 1.4 * q, a ? -l * 7 * q : l * l * -1.5 * q); }
  const enCasa = v => !!F.casas[v]; let junta = 0;
  function meta(v = vista) {
    const t = Math.tan(cam.fov * PI / 360), a = asp();
    if (v === "todo") { const q = 1 - prog, W = alta() ? MAYOR + 2 + (CUADRA - MAYOR - .6) * suave(0, .5, prog) + 2.4 * Math.sin(prog * PI) : CUADRA + 2 + 8.2 * MEDIO * q; Object.assign(M, { el: alta() ? .4 : .3, r: Math.max(W / (t * a), (alta() ? (17.5 * MEDIO + 11.5) * q + 10 : 15) / t), x: 0, y: alta() ? -3 - 1.5 * q : -1.6, z: -1 }); }
    else if (v === "final") Object.assign(M, { el: alta() ? .24 : .2, r: Math.max((alta() ? 9 - 3.4 * junta : 20 - 9.4 * junta) / (t * a), 25 - junta * 3), x: 0, y: (alta() ? 4.6 : 4.4) - junta * (alta() ? .4 : 1), z: junta * 2 });
    else if (esLugar(v)) { const p = foco(v); Object.assign(M, { el: .32, r: Math.max((LUG[v.slice(6)].ancho / 2 + 1.2) / (t * a), 26), x: p.x, y: p.y, z: p.z }); }
    else { const p = foco(v); Object.assign(M, { el: alta() ? .52 : .34, r: Math.max((alta() ? 5.5 : 7) / (t * a), 23), x: p.x, y: p.y, z: p.z }); }
  }
  const esLugar = v => v.startsWith("lugar:"), foco = v => esLugar(v) ? islas[v.slice(6)].localToWorld(V(0, alta() ? 1 : 2.4, .8)) : islas[F.casas[v].lugar].localToWorld(V(F.casas[v].dx, alta() ? 1.9 : 2.7, alta() ? 1.6 : .8));
  // punto de la calle entre una casa y la siguiente, según lo arrastrado
  const enCalle = () => { const u = Math.min(CASAS.length - 1, Math.max(0, CASAS.indexOf(vista) + desl)), i = Math.max(0, Math.min(CASAS.length - 2, Math.floor(u))); return CASAS[1] ? foco(CASAS[i]).lerp(foco(CASAS[i + 1]), u - i) : foco(CASAS[0]); };
  const tramo = () => { const u = CASAS.indexOf(vista) + desl, i = Math.min(CASAS.length - 2, Math.max(0, Math.floor(u))); return CASAS[1] ? foco(CASAS[i]).distanceTo(foco(CASAS[i + 1])) : 10; };
  function apunta(v, az = 0) {
    vista = v; zoom = 1; desl = px = py = 0; meta(); M.az = az; $("#volver").hidden = v === "todo" || v === "final"; $("#pie").style.visibility = v === "todo" ? "" : "hidden"; $("#casa").hidden = !enCasa(v); if (enCasa(v)) { $("#casa b").textContent = F.casas[v].nombre; barraCasa(); }
    const q = v === "todo" || v === "final" ? Math.max(40, CUADRA * 1.3) : esLugar(v) ? LUG[v.slice(6)].ancho / 2 + 5 : 17, c = mundo.userData.luces[1].shadow.camera; Object.assign(c, { left: -q, right: q, top: q, bottom: -q }); c.updateProjectionMatrix();
  }
  const barraCasa = () => { const mia = !!yo && (suelto(yo) ? vista === casaDe(yo) : IDS.includes(yo) && !abiertos.has(yo) && F.personas[yo].casa === vista); $("#mio").hidden = !mia; };
  function irA(v) { Son.caja("G5", 0, 1, .12); apunta(v); }
  const vecina = n => irA(CASAS[(CASAS.indexOf(vista) + n + CASAS.length) % CASAS.length]);

  function tamano() {
    const w = innerWidth, h = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio || 1, w < 800 ? 1.75 : 2)); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const az = M.az; meta(); M.az = az; if (E) { E.cam.aspect = w / h; E.encuadra(); }
  }
  addEventListener("resize", tamano);

  /* ---- toques ---- */
  const ray = new T.Raycaster(), dedos = new Map(); let mov = 0, pz0 = 0;
  const punto = e => ({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2, cx: e.clientX, cy: e.clientY });
  const L = $("#lienzo"), gira = dx => M.az = Math.min(1.15, Math.max(-1.15, M.az - dx * .006)); let impulso = 0;
  // al soltar, la calle se acomoda en la casa más cercana
  function acomoda() { lleva = false; if (!enCasa(vista) || !desl) return; const i = CASAS.indexOf(vista), t = Math.abs(desl) < .5 && (Math.abs(desl) > .16 || Math.abs(impulso) > 7) ? i + Math.sign(desl) : Math.round(i + desl), k = CASAS[Math.min(CASAS.length - 1, Math.max(0, t))], az = M.az, z = zoom; if (k !== vista) Son.caja("G5", 0, .7, .08); apunta(k, az); zoom = z; }
  L.addEventListener("contextmenu", e => e.preventDefault());
  L.addEventListener("pointerdown", e => { Son.iniciar(); $("#menu").hidden = true; try { L.setPointerCapture(e.pointerId); } catch (_) { } dedos.set(e.pointerId, e); mov = 0; impulso = 0; if (E) { E.j?.down?.(punto(e)); } });
  L.addEventListener("pointermove", e => {
    const a = dedos.get(e.pointerId); if (E) { if (a || e.pointerType === "mouse") E.j?.move?.(punto(e)); if (a) dedos.set(e.pointerId, e); return; }
    if (!a || bloqueo) return; const dx = e.clientX - a.clientX, dy = e.clientY - a.clientY; mov += Math.abs(dx) + Math.abs(dy);
    if (dedos.size === 2) { dedos.set(e.pointerId, e); const [p, q] = [...dedos.values()], d = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); if (pz0) zoom = Math.min(1.5, Math.max(.45, zoom * pz0 / d)); pz0 = d; gira(dx * .6); return; }
    dedos.set(e.pointerId, e); if (mov <= 6) return;
    if (e.buttons & 2 || e.shiftKey) { gira(dx); M.el = Math.min(1.35, Math.max(.08, M.el + dy * .004)); return; } // clic derecho: girar
    const f = 2 * C.r * Math.tan(cam.fov * PI / 360) / innerHeight; lleva = true;                                   // el mundo sigue al dedo
    if (enCasa(vista)) { const i = CASAS.indexOf(vista); desl = Math.min(CASAS.length - 1 - i + .12, Math.max(-i - .12, desl - dx * f / tramo())); M.el = Math.min(1.1, Math.max(.12, M.el + dy * .002)); $("#casa b").textContent = F.casas[CASAS[Math.min(CASAS.length - 1, Math.max(0, Math.round(i + desl)))]].nombre; impulso = impulso * .6 - dx * .4; }
    else { const [lx, ly] = esLugar(vista) ? [LUG[vista.slice(6)].ancho / 3, 3] : alta() ? [9, 11 * Math.max(1, MEDIO)] : [CUADRA * .9, 7]; px = Math.min(lx, Math.max(-lx, px - dx * f)); py = Math.min(ly, Math.max(-ly, py + dy * f)); }
  });
  const suelta = e => { const a = dedos.get(e.pointerId); dedos.delete(e.pointerId); pz0 = 0; if (!a) return; if (lleva && !dedos.size) acomoda(); if (E) { E.j?.up?.(punto(e)); return; } if (mov < 8 && !bloqueo && e.type === "pointerup") pica(punto(e)); };
  L.addEventListener("pointerup", suelta); L.addEventListener("pointercancel", suelta);
  L.addEventListener("wheel", e => { e.preventDefault(); if (!E && !bloqueo) zoom = Math.min(1.5, Math.max(.45, zoom * (1 + e.deltaY * .001))); }, { passive: false });
  addEventListener("keydown", e => { if (!$("#inicio").hidden) return; if (!E && !bloqueo && enCasa(vista) && /^Arrow(Left|Right)$/.test(e.key)) vecina(e.key === "ArrowLeft" ? -1 : 1); if (E?.R?.teclado && e.code === "Space" && !e.repeat && !/BUTTON|A/.test(document.activeElement?.tagName)) { e.preventDefault(); E.j.down?.(punto({ clientX: innerWidth / 2, clientY: innerHeight / 2 })); } if (e.key === "Escape") { if (!$("#carta").hidden && cierraCarta) cierraCarta(); else if (E?.R) salir(); else if (!$("#volver").hidden && !bloqueo) apunta("todo"); } });
  addEventListener("keyup", e => { if (E?.R?.teclado && e.code === "Space") E.j.up?.(); });
  function pica(p) {
    ray.setFromCamera(p, cam); const o = toca.map(t => t.o), h = ray.intersectObjects(o, true).find(h => h.object.isMesh);
    if (h && vista !== "todo" && !esLugar(vista)) { let q = h.object; while (q && !o.includes(q)) q = q.parent; toca[o.indexOf(q)]?.f(); return; }
    if (vista === "todo" || esLugar(vista)) { const h2 = ray.intersectObjects(Object.values(islas), true).find(h => h.object.isMesh); if (h2) { if (h && final) { let q = h.object; while (q && !o.includes(q)) q = q.parent; toca[o.indexOf(q)]?.f(); } else { let q = h2.object; while (q && !Object.values(islas).includes(q)) q = q.parent; const k = Object.keys(islas).find(k => islas[k] === q), x = q.worldToLocal(h2.point.clone()).x; esLugar(vista) ? LUG[k].n && irA(LUG[k].casas.reduce((a, b) => Math.abs(a.dx - x) < Math.abs(b.dx - x) ? a : b).id) : abreLugar(k); } } }
  }
  let bur; function habla(d, t) { bur?.b.remove(); const b = document.createElement("div"); b.className = "bur"; b.textContent = t || d.userData.frase; $("#etqs").append(b); const q = F.personas[d.userData.id] || {}; bur = { b, d, t: 3.2, h: Math.max(2.5, ((q.alto || 1) * 1.03 + .83) * (q.s || 1) + .5) }; Son.caja("E5", 0, .7, .12); Son.caja("A5", .1, .7, .1); d.userData.brinco = 0; }

  /* ---- regalos abiertos: saltan y giran al tocarlos ---- */
  function juega(id) { const r = G[id]; if (r.t < 1.6) return; r.t = 0; Son.gana(); confeti.tira(r.g.localToWorld(V(0, 1, 0)), Rg[id]?.cosa === "aretes" ? ["#ffd35c", "#fff"] : FIESTA, 40, 4.5); }
  function mueveJuguete(id, dt) {
    const r = G[id], g = r.g; if (!veo(id)) { const s = Math.sin(tiempo * 2.4 + r.base.x * 2), mio = id === yo ? Math.max(0, Math.sin(tiempo * 2.2)) * .16 : 0; g.position.copy(r.base); g.position.y += mio; g.rotation.set(0, -.25, s * .025); g.scale.y = 1 + Math.sin(tiempo * 4.8 + r.base.x) * .015; return; }
    g.children[1]?.userData.salta?.(tiempo); r.t += dt; g.rotation.z = 0; g.scale.y = 1; if (r.t >= 1.6) { g.position.lerp(r.base, Math.min(1, dt * 6)); g.rotation.y += (-.25 - g.rotation.y) * Math.min(1, dt * 5); return; }
    g.position.y = r.base.y + Math.sin(r.t / 1.6 * PI) * .5; g.rotation.y = -.25 + curva(r.t / 1.6) * PI * 2;
  }

  /* ================= RETOS ================= */
  let E = null, cierraCarta = null; const barra2 = $("#barra div");
  const grito = t => { const g = $("#grito"); g.textContent = t; g.classList.remove("si"); void g.offsetWidth; g.classList.add("si"); };
  function nueva(op) {
    cierraEscena(); const s = escena({ ...op }), c = new T.PerspectiveCamera(40, innerWidth / innerHeight, .1, 900), e = { esc: s, cam: c, t: 0, lim: [], glo: [], sac: 0, sx: 0, pos: V(0, 2, 8), mira: V(0, 1, 0), w: 6, h: 6 };
    e.encuadra = () => { const d = e.pos.distanceTo(e.mira); c.fov = Math.min(88, 2 * Math.atan(Math.max(e.h / 2, e.w / 2 / c.aspect) / d) * 180 / PI); c.updateProjectionMatrix(); };
    e.con = new Chispas(s, 420, { papel: 1, tam: .22, g: 8 }); e.bri = new Chispas(s, 200, { tam: .8, g: 2 }); return e;
  }
  function cierraEscena() { if (!E) return; E.lim.forEach(f => f()); E.glo.forEach(b => b.remove()); E.esc.traverse(o => o.geometry?.dispose()); $("#juego").textContent = ""; E = null; }
  function abrirReto(id) {
    Son.iniciar(); Son.callar(); Son.gana(); $("#grito").classList.remove("si"); DESTINO = (F.lugares.find(l => l.id !== lugarDe(id)) || F.lugares[0]).nombre; const R = retoDe(id), e = nueva({ cielo: retoDe(id).noche || F.personas[id].reto === "puntitas" ? ["#14113c", "#2a2264", "#5a3f8f", "#8c5fa8"] : undefined }); modo = "reto"; E = e; e.R = R; e.id = id; let ganado = false; const mio = id === yo && IDS.includes(id) && !veo(id);
    $("#hud").hidden = true; $("#reto").hidden = false; $("#ayuda").hidden = !PRUEBA; $("#reto h2").textContent = R.titulo; $("#reto header p").textContent = R.como; barra2.style.width = "0"; barra2.parentNode.hidden = false; bur?.b.remove(); bur = null;
    const a = {
      esc: e.esc, cam: e.cam, quien: F.personas[id], otro: F.personas[TODOS.filter(i => i !== id && !F.personas[i].bebe && (F.personas[i].s || 1) > .7).sort((a, b) => !!F.personas[b].sinRegalo - !!F.personas[a].sinRegalo)[0]] || F.personas[id], dom: $("#juego"), foto, dice: grito, encuadrar(p, m, w, h) { Object.assign(e, { pos: p, mira: m, w, h }); e.encuadra(); }, progreso(n) { barra2.style.width = Math.min(100, n / R.total * 100) + "%"; },
      rayo(p) { ray.setFromCamera(p, e.cam); return ray.ray; }, chispa(p, c, n, f) { e.con.tira(p, c, n, f); }, sacude(k) { if (!calma) e.sac = k; }, sigue(x) { e.sx = x; }, luz(k) { e.esc.userData.luces.forEach(l => l.intensity *= k); },
      limpia(ev, fn) { e.lim.push(() => removeEventListener(ev, fn)); return fn; },
      globo() { const b = document.createElement("div"); b.className = "bur"; $("#juego").parentNode.append(b); e.glo.push(b); b.style.position = "fixed"; const v = V(); return (x, y, z, t) => { if (b.textContent !== t) b.textContent = t; v.set(x, y, z).project(e.cam); const w = b.offsetWidth / 2 + 8; b.style.transform = `translate(${Math.min(innerWidth - w, Math.max(w, (v.x + 1) / 2 * innerWidth))}px,${(1 - v.y) / 2 * innerHeight}px) translate(-50%,-100%)`; }; },
      gana(d = 0) { if (ganado) return; ganado = true; e.win = d + .1; if (mio) entrega().catch(() => { }); }
    };
    e.a = a; e.j = R.crear(a); e.ayuda = mio ? R.ayuda || 25 : 1e9; e.mio = mio;
    $("#ayuda").onclick = () => { if (E === e) { entrega().catch(() => { }); revela(id); } };
  }
  function salir() { cierraEscena(); $("#grito").classList.remove("si"); modo = "mundo"; $("#reto").hidden = true; $("#hud").hidden = false; Son.ambiente(); }
  $("#salir").onclick = salir;

  // le avisa al servidor que pasé mi reto; él guarda la fecha y manda mi regalo
  let pide = null, llego = null;
  function entrega() { caja.pone("juego-gane", yo); return pide ||= Cuadra.completa(yo).then(j => { llego = j; caja.pone("juego-gane", null); return j; }).finally(() => pide = null); }
  // terminó el reto de otra persona: el regalo sigue sellado
  function visita(id) { salir(); if (vista !== F.personas[id].casa) apunta(F.personas[id].casa); if (veo(id)) return; bloqueo = true; tarjeta({ de: `El reto de ${nom(id)}`, titulo: "¡Lo pasaste!", texto: `El regalo sigue sellado hasta que ${nom(id)} pase su propio reto. Te toca aguantar la curiosidad.`, boton: "Volver a la calle", sola: 1 }, () => bloqueo = false); }

  async function revela(id) {
    if (suelto(id)) { salir(); apunta(casaDe(id)); bloqueo = true; Son.gana(); tarjeta({ de: `El reto de ${nom(id)}`, titulo: "¡Lo lograste!", texto: F.personas[id].premio || TX.premio, boton: "Volver a la calle", sola: 1 }, () => { bloqueo = false; habla(gente[id]); }); return; }
    if (id !== yo) return visita(id);
    $("#grito").classList.remove("si"); const e = nueva(); E = e; modo = "reto"; e.R = null; $("#reto").hidden = true; const vert = () => innerWidth < innerHeight;
    const pone = () => { e.pos = V(0, 2.5, 8.2); e.mira = V(0, 1.25, 0); e.w = 5; e.h = 5.2; e.encuadra(); }; pone(); e.lado = 0;
    const [c, ci] = COL[id], cj = new T.Group(), caja = pz(p => cajaRegalo(p, c, ci, false)).malla(), tapa = pz(p => tapaRegalo(p, c, ci)).malla(); tapa.position.y = .78; cj.add(caja, tapa); cj.scale.setScalar(1.75); e.esc.add(cj);
    e.esc.add(pz(p => { p.cil("#5a2f7a", 3.4, 3.9, .4, { y: -.4, n: 40 }).cil("#6f3f93", 2.7, 2.8, .1, { y: -.08, n: 40 }); for (let i = 0; i < 22; i++) { const q = i / 22 * PI * 2; p.foco(FIESTA[i % 5], .08, Math.cos(q) * 3.3, .05, Math.sin(q) * 3.3); } }).malla(1.2));
    const luz = puntos([[V(0, 1.2, 0), "#ffd98a"]], 12, 0); e.esc.add(luz);
    let obj = new T.Group(), q = ""; obj.visible = false; let paso = 0, g = 0;
    e.j = { update(dt) { g += dt; if (paso === 0) { cj.rotation.y = Math.sin(g * 1.3) * .35; const s = Math.max(0, Math.sin(g * 3)) ** 8; tapa.position.y = .78 + s * .1; cj.rotation.z = s * Math.sin(g * 40) * .03; } if (obj.visible) { obj.rotation.y = Math.sin(g * .7) * (q === "tarjeta" ? .38 : q === "saltarin" || q === "corazon" ? .5 : .7); if (obj.userData.salta) obj.userData.salta(g); if (paso === 2) obj.position.y = (vert() ? 1.1 : .35) + Math.sin(g * 1.6) * .1; if (Math.random() < .1) e.bri.tira(V(Math.random() * 3 - 1.5, Math.random() * 3, 1), ["#ffe9a8"], 1, .4, 1); } }, down() { if (paso === 0) abre(); } };
    const b = $("#abre"); b.hidden = false; b.textContent = "Abrir el regalo"; b.disabled = false; b.onclick = () => abre(); b.focus({ preventScroll: true });
    async function abre() {
      if (paso) return; paso = 1; b.disabled = true; b.textContent = "Trayendo tu regalo…"; let r = Rg[id];
      if (!r) { try { const j = llego?.regalos?.[id] ? llego : await entrega(); r = { ...j.regalos[id], id }; } catch (_) { if (E === e) { paso = 0; b.disabled = false; b.textContent = "No hay conexión. Intentar otra vez"; } return; } } if (E !== e) return;
      obj = cosa(r, 1.6); obj.visible = false; e.esc.add(obj); q = r.cosa; b.hidden = true; Son.barrido(200, 1200, .7, .08); const s = .95, R = { chaqueta: 1.1, tarjeta: 1.12, aretes: 1.25, saltarin: 1 }[q] || 1;
      await anima(.7, k => { cj.rotation.z = Math.sin(k * 50) * .05 * k; cj.scale.set(1.75 * (1 + k * .08), 1.75 * (1 - k * .14), 1.75 * (1 + k * .08)); }); Son.boom(); Son.gana(); e.con.tira(V(0, 1.6, 0), FIESTA, 240, 8, 2.4); e.bri.tira(V(0, 1.6, 0), ["#ffd98a", "#fff"], 90, 5, 1.6); if (!calma) e.sac = .3;
      obj.visible = true; obj.scale.setScalar(.01); anima(1, k => { tapa.position.set(k * 3.5, .78 + Math.sin(k * PI) * 2.4 - k * 1.5, -k * 2); tapa.rotation.set(-k * 4, k, -k * 5); }, t => t);
      luz.material.opacity = 1; anima(2.2, k => { luz.material.opacity = 1 - k * .55; });
      await anima(1.5, k => { obj.scale.setScalar(Math.max(.01, k * R * s)); obj.position.y = Math.sin(Math.min(1, k) * PI / 2) * 1.2; }, elastico);
      anima(.8, k => { cj.position.y = -k * 3.2; cj.scale.setScalar(1.75 * (1 - k * .99)); }); await anima(.8, k => { obj.position.y = 1.2 + ((vert() ? 1.1 : .35) - 1.2) * k; e.lado = k; }); paso = 2;
      muestra(r, async () => { const j = llego; llego = null; cierraEscena(); modo = "mundo"; if (j) aplica(j); $("#hud").hidden = false; await acerca("¡Más cerquita!"); if (!final) { bloqueo = false; habla(gente[id], "¡Ya puedo visitar a los demás!"); } }, TX.saludo);
    }
  }

  /* ---- tarjetas ---- */
  let voz; function tarjeta(o, cierra) {
    const c = $("#carta"), pl = t => [].concat(t || []).map(x => `<p>${esc(x)}</p>`).join(""); voz?.pause(); const t = o.tarjeta;
    c.innerHTML = `<p class="de">${esc(o.de)}</p><h2>${esc(o.titulo)}</h2>${o.fotos || o.voz ? `<figure class="${o.fotos ? "" : "sin"}">${(o.fotos || []).map(f => `<img alt="${esc(o.alt || "")}" src="fotos/${esc(f)}">`).join("")}${o.voz ? `<button id="oir"><i></i><span>Escuchar${o.quien ? " a " + esc(o.quien) : ""}</span></button>` : ""}</figure>` : ""}${t ? `<div class="vale clave" style="--v:${esc(t.color[1])}"><span>${esc(t.tipo)}</span>${esc([t.lugar.replace("\n", " "), t.valor].filter(Boolean).join(", "))}${t.clave ? `<b>${esc(TX.canje)} <q>${esc(t.clave)}</q></b>` : ""}</div>` : ""}${pl(o.texto)}${o.html || ""}${o.vale ? `<div class="vale">${esc(o.vale)}</div>` : ""}${o.sola ? "" : `<p class="firma">${esc(F.firma)}</p>`}<div class="fila"><button id="listo">${esc(o.boton || "Listo")}</button>${o.otro ? `<button class="osc" id="otro">${esc(o.otro[0])}</button>` : ""}</div>`;
    c.classList.toggle("bono", !!t); c.hidden = false; c.scrollTop = 0; c.style.animation = "none"; void c.offsetWidth; c.style.animation = "";
    voz = null; if (o.voz) {
      const b = $("#oir"), u = "voces/" + o.voz, a = voz = new Audio(), di = (t, k) => { if (voz !== a) return; b.lastChild.textContent = t; b.classList.toggle("va", !!k); }, quien = o.quien || "este audio";
      a.preload = "auto"; fetch(u).then(r => r.ok ? r.blob() : Promise.reject()).then(x => { if (!a.src) a.src = URL.createObjectURL(x); }).catch(() => { if (!a.src) a.src = u; });
      b.onclick = () => { if (!a.paused) return a.pause(); if (!a.src) a.src = u; Son.callar(); a.play().catch(() => di("No sonó. Toca otra vez")); };
      a.onplay = () => di("Pausar", 1); a.onpause = () => di(a.ended ? "Escuchar otra vez" : `Seguir oyendo a ${quien}`); a.onended = () => { di("Escuchar otra vez"); b.style.setProperty("--va", 0); }; a.ontimeupdate = () => b.style.setProperty("--va", a.duration ? a.currentTime / a.duration : 0);
    }
    cierraCarta = () => { c.hidden = true; cierraCarta = null; voz?.pause(); cierra?.(); }; $("#listo").onclick = () => o.hace ? (c.hidden = true, cierraCarta = null, o.hace()) : cierraCarta(); if (o.otro) $("#otro").onclick = () => { c.hidden = true; cierraCarta = null; voz?.pause(); o.otro[1](); }; c.focus({ preventScroll: true });
  }
  const muestra = (r, f, boton, otro) => tarjeta({ ...r, de: "Para " + nom(r.id), boton, otro }, f);
  const tarjetaDe = id => { bloqueo = true; juega(id); muestra(Rg[id], () => bloqueo = false, "Cerrar", ["Jugar su reto", () => { bloqueo = false; abrirReto(id); }]); };
  const invita = id => { const ya = abiertos.has(id); bloqueo = true; tarjeta({ de: `La caja de ${nom(id)}`, titulo: ya ? "Ya abrió su regalo" : "Todavía está sellada", texto: ya ? "Dale un momento, que ya llega." : `Puedes jugar su reto, pero el regalo solo se abre cuando ${nom(id)} lo pase.`, boton: "Jugar el reto", sola: 1, hace: () => { bloqueo = false; abrirReto(id); }, otro: ["Cerrar", () => bloqueo = false] }, () => bloqueo = false); };
  function cartaInicial() { bloqueo = true; tarjeta({ ...F.carta, de: "Para todos", boton: "Cerrar" }, () => bloqueo = false); }
  function quienFalta() {
    bloqueo = true; const si = IDS.filter(i => abiertos.has(i)), no = IDS.filter(i => !abiertos.has(i)), l = (t, a) => a.length ? `<p class="lista"><b>${t}</b>${a.map(i => `<span style="--c:${COL[i][0]}">${esc(nom(i))}</span>`).join("")}</p>` : "", msj = encodeURIComponent(`${no.length === 1 ? "Falta" : "Faltan"} ${lista(no.map(nom))} por abrir su regalo. Entren con su nombre: ${location.origin}${location.pathname}`);
    tarjeta({ de: TX.calle, titulo: no.length ? `${no.length === 1 ? "Falta 1 regalo" : `Faltan ${no.length} regalos`}` : "¡Todos abrieron!", html: l("Por abrir", no) + l("Ya abrieron", si) + (no.length && Cuadra.compartido && !PRUEBA ? `<div class="fila"><a class="btn osc" target="_blank" rel="noopener" href="https://wa.me/?text=${msj}">Avisar por WhatsApp</a></div>` : ""), boton: "Cerrar", sola: 1 }, () => bloqueo = false);
  }
  $("#faltan").onclick = quienFalta; $("#leercarta").onclick = () => { $("#menu").hidden = true; if (!bloqueo) cartaInicial(); };

  /* ---- la calle se une ---- */
  const kmTxt = p => Math.round(F.km * (1 - p)).toLocaleString("es-CO") + " km";
  function hud() {
    $("#km").textContent = kmTxt(prog); $("#hilo div").style.width = (1 - prog) * 100 + "%"; const n = abiertos.size, q = TOTAL - n; $("#kmt").textContent = q ? TX.distancia : TX.juntos; $("#faltan").textContent = q === 1 ? "Falta 1 regalo por abrir" : q ? `Faltan ${q} regalos por abrir` : "Todos abrieron su regalo"; $("#verfinal").hidden = q > 0; if (enCasa(vista)) barraCasa();
    for (const k in LUG) { const t = IDS.filter(i => lugarDe(i) === k), f = t.filter(i => !abiertos.has(i)).length; LUG[k].reg = !t.length ? "" : f ? `${f} ${f === 1 ? "regalo" : "regalos"} por abrir` : "todo abierto"; } reloj();
  }
  async function acerca(dice) {
    bloqueo = true; apunta("todo"); const de = prog, a = abiertos.size / TOTAL; hud(); $("#km").textContent = kmTxt(de); await espera(1.1); if (dice) grito(dice); Son.barrido(110, 220, 2.2, .12);
    await anima(2.4, k => { prog = de + (a - de) * k; $("#km").textContent = kmTxt(prog); $("#hilo div").style.width = (1 - prog) * 100 + "%"; meta(); }); Son.encaje(); if (!calma) sacudida = .5;
    if (a >= 1) return elFinal(); await espera(.6); bloqueo = false; hud(); Son.ambiente();
  }
  // cada tanto pregunta si alguien más abrió su regalo
  let mirando = false; async function mira() {
    if (!yo || !Cuadra.compartido || mirando || document.hidden) return; mirando = true;
    try { const j = await Cuadra.lee(yo); if (E || bloqueo || final || pide || llego) return; const n = aplica(j); if (n.length) { if (Rg[n[0]]) juega(n[0]); await acerca(n.length === 1 ? `¡${nom(n[0])} abrió su regalo!` : n.length < 4 ? `¡${lista(n.map(nom))} abrieron!` : `¡${n.length} regalos más!`); } } catch (_) { } finally { mirando = false; }
  }
  setInterval(mira, 20000); document.addEventListener("visibilitychange", mira);

  /* ---- final: cero kilómetros ---- */
  // la foto del grupo: los grandes atrás, los niños y las mascotas adelante
  const talla = i => F.personas[i] ? (F.personas[i].s || 1) * (F.personas[i].alto || 1) * (F.personas[i].bebe ? .3 : 1) : .2, porTalla = Object.keys(gente).sort((a, b) => talla(b) - talla(a)), ATRAS_N = Math.min(12, Math.max(porTalla.filter(i => talla(i) > .72).length, Math.ceil(porTalla.length / 2)));
  const centro = l => l.reduce((s, x, i) => { i % 2 ? s.unshift(x) : s.push(x); return s; }, []), orden = [...centro(porTalla.slice(0, ATRAS_N)), ...centro(porTalla.slice(ATRAS_N))];
  const lugarFila = i => { const at = i < ATRAS_N, n = at ? ATRAS_N : orden.length - ATRAS_N, k = at ? i : i - ATRAS_N; return V((k - (n - 1) / 2) * Math.min(1.42, 17 / n), ANDEN, at ? 3.35 : 4.75); };
  async function elFinal() {
    bloqueo = true; final = true; prog = 1; junta = 0; bur?.b.remove(); bur = null; Son.callar(); $("#hud").hidden = true; mundo.updateMatrixWorld(true); costura.material.opacity = 1; anima(3, k => { costura.material.opacity = 1 - k * .6; });
    apunta("final", 0); tFin = tiempo; await espera(1); Son.cancion(F.cancion || (NAV ? "noche" : "alegre"), .15, .52); arboles.forEach(a => { a.visible = true; anima(2.6, k => a.scale.setScalar(Math.max(.001, k * .56)), elastico); });
    for (const k in coches) if (coches[k].parent !== mundo) mundo.attach(coches[k]); await espera(1.4);
    $("#etqs").classList.add("fin"); anima(5, k => { junta = k; meta(); }); orden.forEach((id, i) => { const g = gente[id], j = i < ATRAS_N ? Math.round(Math.abs(i - ATRAS_N / 2)) * 1.5 : ATRAS_N * .75 + (i - ATRAS_N) * .8; if (g.parent === ronda) return; ronda.attach(g); const a = g.position.clone(), q = lugarFila(i), ry = g.rotation.y, rf = -q.x * .02, dr = Math.atan2(Math.sin(rf - ry), Math.cos(rf - ry)); g.rotation.set(0, ry, 0); espera(j * .28).then(() => { Son.bien(j | 0); return anima(1.3, k => { g.position.lerpVectors(a, q, k); g.position.y = Math.abs(Math.sin(k * PI * 3)) * 1.1 * (1 - k * .4); g.rotation.y = ry + dr * k; }, t => t); }); });
    await espera(5.4); baila = true; $("#cero span").textContent = TX.distancia; $("#cero").classList.add("si"); await espera(5.5); $("#cero").classList.remove("si"); await espera(.8);
    tarjeta({ ...F.final, de: TX.paraTodos, boton: "Quedarnos en la calle" }, () => { bloqueo = false; $("#hud").hidden = false; apunta("todo", 0); hud(); Son.ambiente(); }); clearTimeout(elFinal.m);
  }
  $("#verfinal").onclick = () => elFinal();

  /* ---- hora de cada casa ---- */
  function reloj() {
    const ya = new Date(); for (const k in LUG) {
      const c = LUG[k], p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: c.zona, month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(ya).map(x => [x.type, +x.value])), h = p.hour, m = p.minute;
      const hora = `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "a. m." : "p. m."}`, f = 1440 - h * 60 - m, D = F.fecha, vis = D && new Date(Date.UTC(2024, D.mes - 1, D.dia - 1)), falta = !D ? "" : p.month === D.mes && p.day === D.dia ? D.hoy : p.month === vis.getUTCMonth() + 1 && p.day === vis.getUTCDate() ? (f >= 60 ? `faltan ${f / 60 | 0} h ${f % 60} min` : `faltan ${f} min`) : "";
      c.et.b.lastChild.innerHTML = [(innerWidth < 600 ? [hora] : [hora, falta && esc(falta)]).filter(Boolean).join(", "), c.reg].filter(Boolean).join("<br>"); c.manos?.forEach(([a, b]) => { a.rotation.z = -(h % 12 + m / 60) / 12 * PI * 2; b.rotation.z = -m / 60 * PI * 2; });
    }
  }
  setInterval(reloj, 15000);

  /* ---- cuadro a cuadro ---- */
  const vv = V(); let cohete = 0;
  function paso(dt) {
    tiempo += dt; for (const a of [...anims]) { a.t += dt; const k = Math.min(1, a.t / a.d); a.fn(a.e(k)); if (k >= 1) { anims.delete(a); a.r(); } }
    $("#etqs").hidden = !!E;
    if (E) {
      const e = E; e.t += dt; if (e.R && !PRUEBA && e.ayuda > 0) { e.ayuda -= dt; if (e.ayuda <= 0) $("#ayuda").hidden = false; }
      e.j?.update?.(dt); if (E !== e) return; e.con.update(dt); e.bri.update(dt); if (e.win) { e.win -= dt; if (e.win <= 0) { e.win = 0; revela(e.id); return; } }
      e.sac = Math.max(0, e.sac - dt); e.xx = (e.xx || 0) + (e.sx - (e.xx || 0)) * Math.min(1, dt * 4); const s = e.sac * .35, l = e.lado || 0, v = innerWidth < innerHeight;
      e.cam.position.copy(e.pos).add(vv.set(e.xx + (Math.random() - .5) * s, (Math.random() - .5) * s, 0)); e.cam.lookAt(vv.copy(e.mira).add(V(e.xx, 0, 0)));
      if (l) e.cam.setViewOffset(innerWidth, innerHeight, v ? 0 : innerWidth * .19 * l, v ? innerHeight * .2 * l : 0, innerWidth, innerHeight); return;
    }
    { const d = mundo.userData.luces[1]; d.target.position.set(C.x, 0, 0); d.position.set(C.x - 14, 22, 18); }
    // los tres pedazos de calle
    anochece(suave(0, 1, prog)); const d = sep(); for (const k in islas) { const i = LUG[k].lado, q = 1 - prog, g = islas[k]; lugarIsla(k, g.position); g.position.y += Math.sin(tiempo * .7 + i * 2) * .35 * q; g.rotation.z = -Math.sign(i) * Math.min(1, Math.abs(i)) * .05 * q; g.updateMatrixWorld(); }
    if (vista !== "todo" && vista !== "final") { const p = enCasa(vista) ? enCalle() : foco(vista); M.x = p.x; M.y = p.y; M.z = p.z; }
    if (!$("#inicio").hidden) { M.az = Math.sin(tiempo * .12) * .3; M.y = alta() ? -10 : -7; } if (vista === "final") { M.az = Math.sin(tiempo * .22) * .13; M.x = Math.sin((tiempo - tFin) * .28) * (alta() ? 4.4 : 1.6); }
    const s = Math.min(1, dt * (calma ? 12 : 2.6)), sl = lleva ? Math.min(1, dt * 16) : s; for (const k in C) C[k] += ((k === "r" ? M.r * zoom : k === "x" ? M.x + px : k === "y" ? M.y + py : M[k]) - C[k]) * (k === "r" || k === "az" ? s : sl); sacudida = Math.max(0, sacudida - dt);
    const q = Math.cos(C.el) * C.r, z = sacudida * .8; cam.position.set(C.x + Math.sin(C.az) * q + (Math.random() - .5) * z, C.y + Math.sin(C.el) * C.r + (Math.random() - .5) * z, C.z + Math.cos(C.az) * q); cam.lookAt(C.x, C.y, C.z); cam.updateMatrixWorld();
    mundo.userData.cielo.position.copy(cam.position); estrellas.position.copy(cam.position); mundo.fog.near = C.r + 25; mundo.fog.far = C.r + 190; nubes.rotation.y += dt * .004; nubes.position.y = alta() ? -13 * (1 - prog) : 0;
    // gente
    for (const id in gente) { const g = gente[id], u = g.userData, i = orden.indexOf(id); if (g.parent !== ronda) g.position.y = u.base.y; const f = g.children[0]; f.scale.y = 1 + Math.sin(tiempo * 2.6 + i) * .018; f.rotation.z = Math.sin(tiempo * (u.perro ? 3.4 : 1.4) + i * 1.7) * .03; if (u.brinco !== undefined) { u.brinco += dt * 2.2; f.position.y = Math.abs(Math.sin(u.brinco * PI)) * .7; if (u.brinco >= 2) { u.brinco = undefined; f.position.y = 0; } } else if (baila) f.position.y = Math.max(0, Math.sin(tiempo * 3.4 - i * .55)) * .42; }
    for (const k in coches) { const c = coches[k], i = LUG[k].i; if (c.parent === mundo) { const L = CUADRA * 2, x = ((c.position.x + dt * (i % 2 ? 2.3 : -2.1) + L / 2) % L + L) % L - L / 2; c.position.x = x; c.position.y = .05; c.position.z += ((i % 2 ? -.72 : .28) - c.position.z) * Math.min(1, dt * 2); c.scale.setScalar(Math.max(.001, Math.min(1, (L / 2 - Math.abs(x)) / 2.2))); } c.children[0].position.y = Math.abs(Math.sin(tiempo * 7 + i)) * .025; } IDS.forEach(id => mueveJuguete(id, dt));
    for (const { m, h } of nieves) { const np = m.geometry.attributes.position; for (let i = 0; i < np.count; i++) { let y = np.getY(i) - dt * (.7 + i % 5 * .16); np.setY(i, y < 0 ? 12 : y); np.setX(i, Math.max(-h, Math.min(h, np.getX(i) + Math.sin(tiempo + i) * dt * .25))); } np.needsUpdate = true; }
    { const t = tiempo % 5 / 1.5, a = t < 1 ? t : 2, x = PISCINA.x - 1.4 + a * 2.8; delfines.forEach(d => { d.position.set(x, a > 1 ? -5 : Math.sin(a * PI) * 2.1 - .7, PISCINA.z); d.rotation.z = (.5 - a) * 2.1; d.visible = a <= 1; }); }
    arcos.forEach(({ a, b, m }) => { islas[a].localToWorld(finA.set(0, 5, 0)); islas[b].localToWorld(finB.set(0, 5, 0)); const p = m.geometry.attributes.position, h = 3 + d * .75; for (let i = 0; i < p.count; i++) { sube(finA, finB, ((i + tiempo * .7) % p.count) / p.count, h, vv); p.setXYZ(i, vv.x, vv.y, vv.z); } p.needsUpdate = true; m.material.opacity = Math.min(.9, d / 4) * (.45 + prog * .55); });
    if (final) { cohete -= dt; if (cohete <= 0 && (!calma || cohete < -2)) { cohete = .4 + Math.random() * .7; fuegos.tira(V(C.x + (Math.random() - .5) * (alta() ? 16 : 44), 12 + Math.random() * 9, -14 - Math.random() * 10), [FIESTA[Math.random() * 5 | 0], FIESTA[Math.random() * 5 | 0], "#fff"], 95, 9, 2); if (vista === "final") Son.ruido(.5, .1, 500); } arboles.forEach(a => a.userData.b.material.opacity = .7 + Math.sin(tiempo * 3) * .2); }
    fuegos.update(dt); confeti.update(dt);
    // letreros
    etq.forEach(e => { const ver = e.ver(); if (e.b.hidden === ver) e.b.hidden = !ver; if (!ver) return; const p = e.pos().project(cam), w = e.b.offsetWidth / 2 + 6; let x = (p.x + 1) / 2 * innerWidth, y = (1 - p.y) / 2 * innerHeight; if (e.b.classList.contains("ciu")) { x = Math.min(innerWidth - w, Math.max(w, x)); y = Math.max(70 + e.b.offsetHeight, y); } e.b.style.transform = `translate(${x}px,${y}px) translate(-50%,${e.pie ? -50 : -100}%)`; e.b.style.zIndex = 1000 - p.z * 1000 | 0; });
    if (bur) { bur.t -= dt; bur.d.children[0].getWorldPosition(vv); vv.y += bur.d.userData.perro ? 1.5 : bur.h; vv.project(cam); const w = bur.b.offsetWidth / 2 + 10; bur.b.style.transform = `translate(${Math.min(innerWidth - w, Math.max(w, (vv.x + 1) / 2 * innerWidth))}px,${(1 - vv.y) / 2 * innerHeight}px) translate(-50%,-100%)`; bur.b.style.zIndex = 2000; if (bur.t <= 0) { bur.b.remove(); bur = null; } }
  }
  const dibuja = () => ren.render(E ? E.esc : mundo, E ? E.cam : cam);
  let ant = 0; const cuadro = ms => { requestAnimationFrame(cuadro); const dt = Math.min(.05, (ms - ant) / 1000 || .016); ant = ms; paso(dt); dibuja(); };

  /* ---- arranque: pregunta el nombre ---- */
  tamano(); apunta("todo"); Object.assign(C, M, { r: M.r * 1.5, el: .16, az: -.5 }); hud();
  const plano = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim(), GENTE = TODOS.filter(id => !F.personas[id].bebe).map(id => ({ id, n: [...new Set([F.personas[id].nombre, ...(F.personas[id].alias || "").split(",")].map(plano).filter(Boolean))] }));
  const lejos = (a, b) => { let f = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = g; } return f[b.length]; };
  function busca(t) {
    t = plano(t); if (!t) return []; const e = GENTE.filter(g => g.n.some(n => n === t)); const r = GENTE.filter(g => g.n.some(n => n.startsWith(t) || t.startsWith(n + " "))); if (r.length) return (t.includes(" ") && e.length ? e : r).map(g => g.id);
    return GENTE.filter(g => g.n.some(n => n.length > 3 && lejos(n, t) <= (n.length > 6 ? 2 : 1))).map(g => g.id);
  }
  const nota = $("#nota"), opc = $("#opciones"), campo = $("#nombre"), ent = $("#entrar");
  const botones = l => { opc.textContent = ""; l.forEach(id => { const b = document.createElement("button"); b.type = "button"; b.textContent = nom(id); b.onclick = () => entra(id); opc.append(b); }); opc.hidden = !l.length; $("#inicio").classList.toggle("muchos", l.length > 3); };
  const espero = si => { ent.disabled = si; opc.querySelectorAll("button").forEach(b => b.disabled = si); };
  function pregunta() { const v = caja.lee("juego-soy"); botones([]); campo.value = ""; nota.textContent = "Tu regalo te está esperando en tu casa."; if (quien(v)) { nota.textContent = `¿Otra vez por aquí, ${nom(v)}?`; botones([v]); opc.firstChild.textContent = "Entrar como " + nom(v); } espero(false); }
  $("#puerta").onsubmit = e => { e.preventDefault(); Son.iniciar(); const l = busca(campo.value); if (l.length === 1) return entra(l[0]); if (!campo.value.trim()) { nota.textContent = "Escribe tu nombre para abrirte la puerta."; campo.focus(); return; } nota.textContent = l.length ? "¿Cuál de ustedes es?" : "Ese nombre no está en la lista. ¿Eres alguno de estos?"; botones(l.length ? l : GENTE.map(g => g.id)); };
  async function entra(id) {
    Son.iniciar(); espero(true); nota.textContent = `Abriendo la puerta, ${nom(id)}…`; let j, debe = false; yo = id;
    try { if (caja.lee("juego-gane") === id) { j = await entrega(); debe = true; } else j = await Cuadra.lee(id); llego = null; } catch (_) { yo = null; nota.textContent = "No pude conectarme. Revisa el internet y prueba otra vez."; espero(false); return; }
    caja.pone("juego-soy", id); campo.blur(); if (!debe) aplica(j); $("#inicio").hidden = true; $("#hud").hidden = false; $("#soy").textContent = `Soy ${nom(id)}`; if (debe) { llego = j; $("#hud").hidden = true; return revela(id); } Son.gana(); Son.ambiente(); const a = abiertos.size / TOTAL;
    if (final) { hud(); bloqueo = false; return; } if (Math.abs(a - prog) > .001) { await acerca(); if (final) return; } if (abiertos.size === TOTAL) return elFinal();
    hud(); bloqueo = false; apunta(F.personas[id]?.casa || CASAS[0]); IDS.forEach(i => G[i].marca()); if (IDS.includes(id) && !abiertos.has(id)) { zoom = .82; await espera(1.6); if (!E && !bloqueo) habla(gente[id], `¡Hola, ${nom(id)}! Ese es tu regalo`); } else if (suelto(id)) { await espera(1.6); if (!E && !bloqueo) habla(gente[id], "¡Yo también tengo reto!"); }
  }
  pregunta(); Cuadra.lee("").then(j => { if (yo) return; aplica(j); prog = abiertos.size / TOTAL; apunta("todo"); hud(); }).catch(() => { });
  $("#mio").onclick = () => { if (!bloqueo && yo) abrirReto(yo); }; $("#antes").onclick = () => vecina(-1); $("#sigue").onclick = () => vecina(1);
  $("#volver").onclick = () => { Son.caja("C5", 0, .8, .1); apunta("todo"); }; $("#mas").onclick = () => $("#menu").hidden = !$("#menu").hidden;
  $("#sonido").onclick = e => { e.target.textContent = Son.alterna() ? "Apagar la música" : "Prender la música"; };
  $("#cambia").onclick = () => { $("#menu").hidden = true; if (final) { caja.pone("juego-soy", null); location.reload(); return; } caja.pone("juego-soy", null); yo = null; bloqueo = true; $("#hud").hidden = true; apunta("todo"); $("#inicio").hidden = false; pregunta(); Son.callar(); };
  const extra = (t, f) => { const b = document.createElement("button"); b.textContent = t; b.onclick = () => { $("#menu").hidden = true; f(); }; $("#menu").append(b); };
  if (PRUEBA) { extra("Prueba: ver el final", async () => { await Cuadra.pruebaTodos(IDS); location.reload(); }); extra("Prueba: empezar de cero", async () => { await Cuadra.pruebaBorra(); ["juego-soy", "juego-gane"].forEach(k => caja.pone(k, null)); location.reload(); }); }
  window.MUNDO = { LUG, orden, G, M, C, paso, dibuja, abrirReto, revela, irA, apunta, acerca, entra, mira, busca, muneco, gente, get E() { return E; }, get abiertos() { return abiertos; }, get yo() { return yo; }, get bloqueo() { return bloqueo; }, get vista() { return vista; }, info: ren.info };
  requestAnimationFrame(cuadro);
}
