"use strict";
/* Los retos. Cada persona escoge uno en juego.js con reto: "nombre".
   "crear" recibe "a": escena, cámara y ayudas. a.quien es la persona de ese reto y a.otro es alguien más del grupo.
   Devuelve { update(dt), down(punto), move(punto), up(punto) } y al ganar llama a.gana(segundos de espera). */
const fijar = (n, a, b) => Math.min(b, Math.max(a, n));
const ponMalla = (a, fn, tam) => { const g = pz(fn).malla(tam); a.esc.add(g); return g; };
const hoja = (a, html) => { const d = document.createElement("div"); d.className = "mesa"; d.innerHTML = html; a.dom.append(d); return d; };

const MASC = Object.values(JUEGO.mascotas || {}), nomMascota = i => MASC[i]?.nombre || ["Un perrito", "Una perrita"][i];
const mascota = (p, i, o) => { const m = MASC[i] || { tipo: i ? "negro" : "manchado" }; return /^gato/.test(m.tipo) ? gato(p, m.tipo === "gato negro", o) : perro(p, m.tipo, { color: m.color, ...o }); };
let DESTINO = ""; // el vuelo va a un lugar distinto del de quien juega; lo pone mundo.js
const ciudad = () => DESTINO || JUEGO.lugares[0].nombre;

const RETOS = {
  /* Bordar un corazón con hilo dorado */
  bordado: {
    titulo: "El bordado", como: "Lleva la aguja de puntada en puntada, siguiendo el círculo blanco.", total: 20,
    crear(a) {
      a.encuadrar(V(0, 2, 9), V(0, 1, 0), 5, 5);
      const d = hoja(a, '<canvas class="tela" aria-label="Tela para bordar"></canvas>'), c = d.firstChild, g = c.getContext("2d"), S = 460, k = Math.min(2, devicePixelRatio || 1);
      c.width = c.height = S * k; g.scale(k, k);
      const n = 20, fino = [...Array(721)].map((_, i) => { const t = i / 720 * PI * 2; return [S / 2 + 10.5 * 16 * Math.sin(t) ** 3, S / 2 - 8 - 10.5 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
      // puntadas repartidas a la misma distancia sobre el corazón
      const lar = [0]; for (let q = 1; q <= 720; q++) lar[q] = lar[q - 1] + Math.hypot(fino[q][0] - fino[q - 1][0], fino[q][1] - fino[q - 1][1]);
      const P = [...Array(n)].map((_, q) => fino[lar.findIndex(l => l >= lar[720] * q / n)]);
      let i = 0, ag = [S / 2, S - 70], fin = 0, t = 0, flores = [];
      const pinta = () => {
        const cu = "#7d2f60"; g.fillStyle = cu; g.beginPath(); g.roundRect ? g.roundRect(0, 0, S, S, 34) : g.rect(0, 0, S, S); g.fill();
        g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 3; g.setLineDash([11, 9]); g.strokeRect(18, 18, S - 36, S - 36); g.setLineDash([]);
        if (fin) { g.globalAlpha = Math.min(1, fin * 1.4) * .9; g.fillStyle = "#d9384f"; g.beginPath(); P.forEach((p, j) => g[j ? "lineTo" : "moveTo"](...p)); g.fill(); g.globalAlpha = 1; }
        g.lineCap = "round"; g.lineWidth = 7;
        for (let j = 1; j <= i; j++) { const A = P[j - 1], B = P[j % n]; g.strokeStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.moveTo(A[0], A[1] + 3); g.lineTo(B[0], B[1] + 3); g.stroke(); g.strokeStyle = j % 2 ? "#ffd35c" : "#ffc23a"; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); }
        if (P0 && !fin) { g.strokeStyle = "#ffe08a"; g.lineWidth = 3; g.beginPath(); g.moveTo(...P[(i) % n]); const m = P[i % n]; g.quadraticCurveTo((m[0] + ag[0]) / 2, (m[1] + ag[1]) / 2 + 26, ...ag); g.stroke(); }
        const sig = siguiente();
        P.forEach((p, j) => { g.fillStyle = "rgba(20,5,10,.75)"; g.beginPath(); g.arc(...p, 6, 0, 7); g.fill(); if (j === sig && !fin) { g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(...p, 13 + Math.sin(t * 5) * 4, 0, 7); g.stroke(); } });
        if (!fin) { g.save(); g.translate(...ag); g.rotate(.7); g.fillStyle = "#eef1ff"; g.strokeStyle = "#5c5f80"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -40, -3, -72); g.quadraticCurveTo(0, -78, 3, -72); g.quadraticCurveTo(6, -40, 0, 0); g.fill(); g.stroke(); g.restore(); }
        flores.forEach(([x, y, c, r]) => { for (let q = 0; q < 5; q++) { g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(q * 1.257) * r, y + Math.sin(q * 1.257) * r, r * .75, 0, 7); g.fill(); } g.fillStyle = "#ffd35c"; g.beginPath(); g.arc(x, y, r * .6, 0, 7); g.fill(); });
      };
      const loc = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * S, (e.clientY - r.top) / r.height * S]; };
      let P0 = false, toca = false;
      // Con el primer punto marcado, la siguiente puntada es la 1
      const siguiente = () => P0 ? (i + 1) % n : 0;
      const mover = e => { if (fin) return; ag = loc(e); const p = P[siguiente()]; if (Math.hypot(ag[0] - p[0], ag[1] - p[1]) < 34) { if (!P0) { P0 = true; Son.bien(0); } else { i++; Son.bien(i); a.progreso(i); if (i >= n) { fin = .01; Son.gana(); } } } };
      c.style.touchAction = "none";
      c.addEventListener("pointerdown", e => { toca = true; try { c.setPointerCapture(e.pointerId); } catch (_) { } mover(e); });
      c.addEventListener("pointermove", e => { if (toca) mover(e); }); addEventListener("pointerup", a.limpia("pointerup", () => toca = false));
      return { sig: siguiente, update(dt) { t += dt; if (fin) { fin += dt; if (flores.length < 14 && fin > .5 + flores.length * .09) { const q = flores.length, an = q * 2.4, r = 18 + q * 6.4; flores.push([S / 2 + Math.cos(an) * r, S / 2 - 26 + Math.sin(an) * r * .72, ["#fff", "#ffb3c7", "#ffe58a"][q % 3], 9 + q % 3 * 2]); } if (fin > 2.4) a.gana(); } pinta(); } };
    }
  },

  /* Tejo: lanzar el disco y reventar las mechas */
  tejo: {
    titulo: "Tejo", como: "Arrastra hacia atrás, apunta y suelta. Revienta las tres mechas.", total: 3,
    crear(a) {
      a.encuadrar(V(0, 4.6, 8.4), V(0, .7, -3.4), 6.6, 8.2);
      ponMalla(a, p => {
        p.caja("#8a5a3c", 30, .2, 26, { y: -.2, z: -4 }); for (let i = 0; i < 9; i++) p.caja("#7a4b33", 30, .01, .05, { z: -14 + i * 2.6 });
        p.en({ z: -17 }, () => { [[-9, 7, 7], [0, 8, 10.5], [9, 7, 7.5]].forEach(([x, r, h]) => p.cono("#47743f", r, h, { x, n: 9, plano: 1 })); p.caja("#fff", 1.5, .9, .9, { y: 9.3 }).techo("#c65d3b", 1.2, .45, 1.7, { y: 10.2, ry: PI / 2 }).caja("#fff", .55, 1.7, .55, { x: .7, y: 9.3 }).cono("#c65d3b", .46, .5, { x: .7, y: 11, n: 4, ry: PI / 4 }).halo("#fff0c0", .7, 11.4, .5); });
        [[-9.6, 5.6, "#b5583b"], [-6.7, 3.8, "#a34c36"], [-3.9, 5, "#c06a48"], [3.9, 4.4, "#a9503a"], [6.7, 6.1, "#b5583b"], [9.6, 4.2, "#a34c36"]].forEach(([x, h, c]) => p.en({ z: -8.2 }, () => edificio(p, x, 2.5, h, c))); guirnalda(p, V(-7, 5.2, -10), V(0, 5.2, -10), 14, .8); guirnalda(p, V(0, 5.2, -10), V(7, 5.2, -10), 14, .8);
        [-5.4, 5.4].forEach(x => { arbolCalle(p, x, -7, 1.2); arbolCalle(p, x * .92, -3, 1.05); });
      }, 1.2);
      const tab = new T.Group(); tab.position.set(0, .95, -6); tab.rotation.x = .5; a.esc.add(tab);
      tab.add(pz(p => { p.caja("#a06a3f", 6, .5, 6, { y: -.55 }).caja("#6d4a3a", 5.4, .12, 5.4, { y: -.08 }); for (let i = 0; i < 40; i++) p.esf(i % 2 ? "#7b5645" : "#614033", azar(.15, .4), { x: azar(-2.4, 2.4), z: azar(-2.4, 2.4), sy: .22, n: 8 });[[-2.85, 0, .3, 6], [2.85, 0, .3, 6], [0, -2.85, 6, .3], [0, 2.85, 6, .3]].forEach(([x, z, w, d]) => p.caja("#c98b56", w, .4, d, { x, z, y: -.1 })); p.aro("#c0c6d8", .75, .09, { y: .1, rx: PI / 2, n: 30 }); }).malla());
      const me = [[-1.25, -.55], [1.15, .35], [0, -1.3]].map(([x, z]) => { const m = pz(p => p.add(new T.CylinderGeometry(.5, .5, .09, 3).translate(0, .1, 0), "#ff4f8b").add(new T.CylinderGeometry(.26, .26, .1, 3).translate(0, .11, 0), "#ffd35c")).malla(); m.position.set(x, 0, z); tab.add(m); return m; });
      const tejo = pz(p => p.cil("#b9c0d6", .34, .46, .24, { n: 24 }).cil("#8a90b5", .16, .2, .06, { y: .24 })).malla(); a.esc.add(tejo);
      const guia = pz(p => p.aro("#ffffff", .42, .05, { rx: PI / 2, m: "luz" }).aro("#ffffff", .1, .05, { rx: PI / 2, m: "luz" })).malla(); tab.add(guia); guia.visible = false;
      const ini = V(0, .5, 1.2); let ap = null, vuelo = null, t = 0, hechas = 0, esp = 0; tejo.position.copy(ini);
      const blanco = V();
      return {
        mechas: me, down(p) { if (!vuelo && esp <= 0) ap = { x: p.cx, y: p.cy, u: 0, v: 0, f: 0 }; },
        move(p) { if (ap) { const q = Math.min(innerWidth, innerHeight) / 400; ap.u = fijar(-(p.cx - ap.x) / (48 * q), -2.6, 2.6); ap.f = Math.max(0, (p.cy - ap.y) / q); ap.v = fijar(2.4 - ap.f / 34, -2.6, 2.6); } },
        up() { if (ap && ap.f > 14) { vuelo = { t: 0, de: tejo.position.clone(), a: tab.localToWorld(blanco.clone()), loc: blanco.clone() }; Son.barrido(280, 620, .5, .06); } ap = null; guia.visible = false; },
        update(dt) {
          t += dt; esp -= dt;
          if (ap) { guia.visible = ap.f > 14; blanco.set(fijar(ap.u + Math.sin(t * 2.3) * .28, -2.6, 2.6), .22, ap.v); guia.position.copy(blanco); tejo.position.set(ini.x - ap.u * .2, ini.y - .1, ini.z + Math.min(.8, ap.f / 200)); }
          else if (!vuelo && esp <= 0) { tejo.position.lerp(ini, .2); tejo.rotation.set(0, t, 0); }
          me.forEach((m, i) => { m.scale.setScalar(1 + Math.sin(t * 4 + i) * .06); });
          if (vuelo) {
            vuelo.t += dt / .85; const k = Math.min(1, vuelo.t); tejo.position.lerpVectors(vuelo.de, vuelo.a, k); tejo.position.y += Math.sin(k * PI) * 2.6; tejo.rotation.set(k * 7, 0, k * 2);
            if (k >= 1) {
              tejo.rotation.set(.5, 0, 0); const m = me.find(m => m.visible && Math.hypot(m.position.x - vuelo.loc.x, m.position.z - vuelo.loc.z) < .82);
              if (m) { m.visible = false; hechas++; a.progreso(hechas); Son.boom(); a.chispa(tejo.position, FIESTA, 70, 6); a.sacude(.4); a.dice(["¡Mecha!", "¡Moñona!", "¡Eso es, maestro!"][hechas - 1]); if (hechas === 3) a.gana(1.6); }
              else { Son.ruido(.2, .4, 300); a.dice("¡Uy, casi!"); a.chispa(tejo.position, ["#7b5645", "#614033"], 12, 2); }
              vuelo = null; esp = .9;
            }
          }
        }
      };
    }
  },

  /* Encontrar las parejas */
  parejas: {
    titulo: "De a dos", como: "Encuentra las parejas.", total: 6,
    crear(a) {
      a.encuadrar(V(0, 2, 9), V(0, 1, 0), 5, 5);
      const ks = Object.keys(DULCES), im = Object.fromEntries(ks.map(k => [k, a.foto(DULCES[k])])), nom = { bunuelo: "Buñuelos", farol: "Farol", vela: "Vela", estrella: "Estrella", pandereta: "Pandereta", natilla: "Natilla" };
      const m = [...ks, ...ks].map(k => [Math.random(), k]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
      const d = hoja(a, '<div class="cartas">' + m.map((k, i) => `<button data-k="${k}" aria-label="Carta ${i + 1}, tapada"><i></i><b><img alt="" src="${im[k]}"><span>${nom[k]}</span></b></button>`).join("") + "</div>");
      let ab = [], n = 0, quieto = false;
      d.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b || quieto || b.classList.contains("ab")) return;
        b.classList.add("ab"); b.setAttribute("aria-label", nom[b.dataset.k]); ab.push(b); Son.caja(ab.length === 1 ? "E5" : "G5", 0, .8, .12);
        if (ab.length === 2) {
          const [x, y] = ab; ab = [];
          if (x.dataset.k === y.dataset.k) { n++; a.progreso(n); setTimeout(() => { x.classList.add("ok"); y.classList.add("ok"); Son.bien(n); }, 350); if (n === 6) a.gana(1.5); }
          else { quieto = true; setTimeout(() => { [x, y].forEach(q => { q.classList.remove("ab"); q.setAttribute("aria-label", "Carta tapada"); }); quieto = false; }, 850); }
        }
      });
      return { update() { } };
    }
  },

  /* Rompecabezas: una foto de verdad (JUEGO.fotoRompecabezas) o el grupo dibujado */
  rompecabezas: {
    titulo: "El rompecabezas", como: "Arrastra cada ficha a su lugar y arma la foto.", total: 20, ayuda: 90,
    crear(a) {
      a.encuadrar(V(0, 2, 9), V(0, 1, 0), 5, 5);
      const C = 5, R = 4, Q = 160, M = .25, propia = JUEGO.fotoRompecabezas ? "fotos/" + JUEGO.fotoRompecabezas : "";
      const src = propia || a.foto(p => { // todos juntos frente a una laguna
        p.caja("#8fc3dd", 30, .1, 12, { y: .72, z: -9 }); [[-7, 2.1, "#5d7f95"], [-3.4, 1.7, "#6c8fa2"], [.4, 2.3, "#567a8c"], [4.2, 1.8, "#6a8c9c"], [7.4, 2.4, "#527585"]].forEach(([x, h, c]) => p.esf(c, 1, { x, y: .75, z: -15, sx: 3.1, sy: h * .62, n: 18 }));
        [[-4.3, 4.35, 1], [-1.6, 4.75, .8], [2.5, 4.4, 1.15], [4.9, 4.8, .8]].forEach(([x, y, k]) => [[0, 0, .5], [.55, -.06, .38], [-.55, -.08, .36], [.15, .2, .36]].forEach(([u, v, r]) => p.esf("#ffffff", r * k, { x: x + u * k, y: y + v * k - .55, z: -13, sy: .7, n: 14 })));
        p.caja("#79ad58", 30, .2, 12, { y: -.2, z: 0 }).caja("#6a9d50", 30, .5, .4, { y: -.05, z: -4 }); for (let i = 0; i < 70; i++) p.cono(["#8cc067", "#5f9148"][i % 2], .05, .2, { x: Math.sin(i * 12.9) * 4, z: 1.1 + (i * 7 % 10) * .16, n: 4 });
        [[-3.5, -2.2, .8], [3.5, -2.6, 1], [.2, -3.2, 1.2]].forEach(([x, z, k]) => arbolCalle(p, x, z, k));
        const G = Object.values(JUEGO.personas).filter(o => !o.bebe).slice(0, 9).sort((x, y) => (y.s || 1) * (y.alto || 1) - (x.s || 1) * (x.alto || 1)), at = Math.ceil(G.length / 2);
        G.forEach((o, i) => { const k = i < at ? i : i - at, n = i < at ? at : G.length - at, x = (k - (n - 1) / 2) * 1.02; muneco(p, { ...o, x, y: i < at ? .45 : 0, z: i < at ? -.75 : .55, ry: -x * .1 }); });
      }, { t: 800, mira: 1.62, d: 11.6, fondo: ["#7fa9cf", "#cfe2ee", "#f3e9dc"] });
      const caja = document.createElement("div"); caja.className = "fichas"; a.dom.append(caja); const tab = document.createElement("div"); tab.className = "tablero"; caja.append(tab);
      // cada borde compartido sale de un lado y entra en el otro
      const sg = () => Math.random() < .5 ? 1 : -1, vs = [...Array(R)].map(() => [...Array(C - 1)].map(sg)), hs = [...Array(R - 1)].map(() => [...Array(C)].map(sg));
      const orden = [...Array(C * R).keys()]; for (let i = orden.length - 1; i; i--) { const j = Math.random() * (i + 1) | 0;[orden[i], orden[j]] = [orden[j], orden[i]]; }
      const CURVA = [[0, 0, 35, -15, 37, -5], [37, -5, 40, 0, 38, 5], [38, 5, 20, 20, 50, 20], [50, 20, 80, 20, 62, 5], [62, 5, 60, 0, 63, -5], [63, -5, 65, -15, 100, 0]];
      const fichas = [...Array(C * R)].map((_, k) => {
        const c = k % C, r = k / C | 0, el = document.createElement("canvas"); el.width = el.height = Q * (1 + 2 * M); el.setAttribute("role", "img"); el.setAttribute("aria-label", `Ficha ${k + 1}`); caja.append(el);
        const f = { k, c, r, el, ya: false, puesto: orden.indexOf(k), x: 0, y: 0 }; f.traza = g => {
          const lados = [[r ? -hs[r - 1][c] : 0, (t, n) => [t, -n]], [c < C - 1 ? vs[r][c] : 0, (t, n) => [1 + n, t]], [r < R - 1 ? hs[r][c] : 0, (t, n) => [1 - t, 1 + n]], [c ? -vs[r][c - 1] : 0, (t, n) => [-n, 1 - t]]];
          g.beginPath(); g.moveTo(M * Q, M * Q); lados.forEach(([s, m]) => { const q = (t, n) => m(t / 100, n / 100 * s).map(v => (v + M) * Q); if (!s) return g.lineTo(...q(100, 0)); CURVA.forEach(b => g.bezierCurveTo(...q(b[0], b[1]), ...q(b[2], b[3]), ...q(b[4], b[5]))); }); g.closePath();
        }; return f;
      });
      const final = document.createElement("canvas"); final.className = "lista-foto"; final.width = C * Q; final.height = R * Q; caja.append(final);
      const im = new Image(); im.onload = () => { const g = final.getContext("2d"); const pr = C / R, iw = im.naturalWidth, ih = im.naturalHeight, w = Math.min(iw, ih * pr), h = w / pr; g.drawImage(im, (iw - w) / 2, (ih - h) / 2, w, h, 0, 0, C * Q, R * Q); tab.style.backgroundImage = `url(${final.toDataURL("image/jpeg", .8)})`; fichas.forEach(f => { const q = f.el.getContext("2d"); f.traza(q); q.save(); q.clip(); q.drawImage(final, (M - f.c) * Q, (M - f.r) * Q); q.lineWidth = 5; q.strokeStyle = "rgba(255,255,255,.5)"; q.stroke(); q.restore(); q.lineWidth = 1.5; q.strokeStyle = "rgba(40,15,60,.55)"; q.stroke(); }); }; im.src = src;
      let L = 0, bx = 0, by = 0, tx = 0, ty = 0, cols = 5, K = .78, n = 0, lleva = null, dx = 0, dy = 0;
      const pone = (f, x, y, k) => { f.x = x; f.y = y; f.el.style.transform = `translate(${x - L * M}px,${y - L * M}px) scale(${k})`; }, casa = f => pone(f, tx + f.puesto % cols * L * 1.02, ty + (f.puesto / cols | 0) * L * 1.02, K), meta = f => pone(f, bx + f.c * L, by + f.r * L, 1);
      const mide = () => {
        const W = caja.clientWidth, H = caja.clientHeight; if (!W || !H) return; const ancho = W > H * 1.05; cols = ancho ? 4 : 5; L = Math.floor(ancho ? Math.min(W / 9.9, H / 5.3, 150) : Math.min(W / 5.35, H / 8.75, 130));
        if (ancho) { bx = (W - L * 9.55) / 2; by = (H - L * R) / 2; tx = bx + L * 5.4; ty = (H - L * 5.1) / 2; } else { bx = (W - L * C) / 2; by = Math.max(8, (H - L * 8.45) / 2); tx = (W - L * 5.1) / 2; ty = by + L * 4.3; }
        for (const e of [tab, final]) Object.assign(e.style, { width: C * L + "px", height: R * L + "px", transform: `translate(${bx}px,${by}px)` }); fichas.forEach(f => { f.el.style.width = f.el.style.height = L * (1 + 2 * M) + "px"; f.ya ? meta(f) : casa(f); });
      };
      new ResizeObserver(mide).observe(caja); mide();
      const suelta = f => {
        if (f.ya) return; const ex = f.x - bx - f.c * L, ey = f.y - by - f.r * L; f.el.classList.remove("lleva");
        if (Math.hypot(ex, ey) < L * .42) { f.ya = true; f.el.classList.add("ya"); meta(f); n++; a.progreso(n); Son.caja(["C5", "D5", "E5", "G5", "A5"][n % 5], 0, .8, .14); Son.ruido(.04, .3, 2600); if (n === 10) a.dice("¡Vas en la mitad!"); if (n === 16) a.dice("¡Ya casi!"); if (n === C * R) { caja.classList.add("fin"); a.dice("¡Todos juntos!"); Son.gana(); a.gana(2.8); } }
        else { if (f.x > bx - L * .6 && f.x < bx + L * (C - .4) && f.y > by - L * .6 && f.y < by + L * (R - .4)) Son.ups(); casa(f); }
      };
      fichas.forEach(f => {
        f.el.onpointerdown = e => { if (f.ya || lleva) return; e.preventDefault(); Son.iniciar(); lleva = f; try { f.el.setPointerCapture(e.pointerId); } catch (_) { } const b = caja.getBoundingClientRect(); dx = L / 2; dy = L * (e.pointerType === "touch" ? .85 : .5); f.el.classList.add("lleva"); pone(f, e.clientX - b.left - dx, e.clientY - b.top - dy, 1.06); Son.caja("E5", 0, .4, .07); };
        f.el.onpointermove = e => { if (lleva !== f) return; const b = caja.getBoundingClientRect(); pone(f, e.clientX - b.left - dx, e.clientY - b.top - dy, 1.06); };
        f.el.onpointerup = f.el.onpointercancel = () => { if (lleva !== f) return; lleva = null; suelta(f); };
      });
      return { fichas, meta: f => ({ x: bx + (f.c + .5) * L, y: by + (f.r + .5) * L }), mide, update() { } };
    }
  },

  /* Vuelo entre dos ciudades */
  vuelo: {
    get titulo() { return "Vuelo a " + ciudad(); }, como: "Mueve el dedo o el mouse para volar. Atrapa 15 estrellas.", total: 15,
    crear(a) {
      a.encuadrar(V(0, 4, 11), V(0, 1.5, -4), 8.5, 8);
      const mar = new T.Mesh(new T.PlaneGeometry(240, 240).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: lin("#2b6f9f"), roughness: .5 })); mar.position.y = -6; a.esc.add(mar);
      const olas = [...Array(26)].map((_, i) => { const m = ponMalla(a, p => p.esf(i % 4 ? "#ffd9cf" : "#9be2ea", 1, { sx: i % 4 ? 2.6 : 3.4, sy: i % 4 ? .9 : .05, n: 10 }).esf("#ffc4bd", .8, { x: i % 4 ? 1.8 : 0, y: -.1, sy: i % 4 ? 1 : .05, n: 10 })); m.position.set((Math.random() - .5) * 60, i % 4 ? -4.6 + Math.random() : -5.95, -Math.random() * 100); return m; });
      const av = new T.Group(); av.scale.setScalar(.62); a.esc.add(av);
      av.add(pz(p => { p.esf("#e8404a", .55, { sz: 2.2 }).esf("#fff", .4, { y: -.15, sz: 2.5, sy: .9 }).caja("#ffd35c", 3.9, .1, .8, { y: .02, z: -.05 }).caja("#ffd35c", 1.5, .08, .45, { y: .15, z: 1.05 }).caja("#e8404a", .1, .75, .5, { y: .2, z: 1.1 }).esf("#9be2ff", .3, { y: .42, z: -.1, sy: .9 }).esf("#e8b088", .2, { y: .62, z: 0 }).aro("#fff", .18, .05, { y: .73, rx: PI / 2 }).cono("#e03a44", .18, .36, { y: .74, rx: .4 }).cil("#fff", .1, .1, .2, { z: -1.2, rx: -PI / 2 });[-1.93, 1.93].forEach((x, i) => p.foco(i ? "#5fe0b0" : "#ff5b5b", .07, x, .08, -.05)); }).malla(1));
      const he = pz(p => p.caja("#5a3421", .1, 1.5, .05, { y: -.75 }).caja("#5a3421", 1.5, .1, .05, { y: -.05 })).malla(); he.position.z = -1.42; av.add(he);
      const est = [...Array(12)].map(() => { const m = ponMalla(a, p => { estrella(p, "#ffd84a", .5, { m: "luz" }); p.halo("#ffd84a", 0, 0, 0); }, 3); m.position.z = 99; return m; }), nub = [...Array(4)].map(() => { const m = ponMalla(a, p => p.esf("#7d6a9a", .85, { sx: 1.3 }).esf("#6d5b8a", .65, { x: .95, y: -.12 }).esf("#6d5b8a", .6, { x: -.95, y: -.1 }).caja("#ffd84a", .12, .7, .05, { y: -1.3, rz: .3, m: "luz" })); m.position.z = 99; return m; });
      const de = V(0, 1.6, 0); let t = 0, sal = 0, n = 0, ie = 0, golpe = 0, x0 = 0, y0 = 1.6, vel = 20, sn = 0;
      const W = () => Math.min(3.6, 4.6 * a.cam.aspect);
      const mov = p => de.set(p.x * W() * 1.15, fijar(1.7 + p.y * 3.1, -.9, 4), 0);
      return {
        de, est, down: mov, move: mov, update(dt) {
          t += dt; golpe -= dt; const v = golpe > 0 ? 9 : vel;
          av.position.x += (de.x - av.position.x) * Math.min(1, dt * 7); av.position.y += (de.y - av.position.y) * Math.min(1, dt * 7); av.rotation.z = fijar((av.position.x - de.x) * .35, -.6, .6) + (golpe > 0 ? Math.sin(t * 40) * .15 : 0); av.rotation.x = fijar((de.y - av.position.y) * .2, -.35, .35); he.rotation.z += dt * 26;
          olas.forEach(o => { o.position.z += v * dt; if (o.position.z > 14) { o.position.z = -90; o.position.x = (Math.random() - .5) * 60; } });
          sal -= dt; if (sal <= 0 && n < 15) { sal = .52; if (ie % 7 === 0) { x0 = (Math.random() - .5) * 1.6 * W(); y0 = .4 + Math.random() * 2.6; } const s = est.find(e => e.position.z > 12); if (s) { s.visible = true; s.position.set(fijar(x0 + Math.sin(ie * .55) * W() * .5, -W(), W()), y0 + Math.cos(ie * .5) * .6, -58); } ie++; if (ie % 6 === 3) { const c = nub.find(e => e.position.z > 12); if (c) c.position.set((Math.random() - .5) * 2 * W(), Math.random() * 3.4, -62); } }
          est.forEach(s => { s.position.z += v * dt; s.rotation.y = Math.sin(t * 3 + s.position.z * .1) * .6; if (s.position.z > 2.5 && s.position.z < 50) { s.visible = false; s.position.z = 99; } if (s.visible && s.position.z < 12 && Math.abs(s.position.z) < 1.1 && Math.hypot(s.position.x - av.position.x, (s.position.y - av.position.y) * .9) < 1.2) { s.visible = false; if (n >= 15) return; n++; a.progreso(n); Son.bien(sn++); a.chispa(s.position, ["#ffd84a", "#fff"], 14, 4); if (n === 5) a.dice("¡Despegamos!"); if (n === 10) a.dice("¡Vas en camino!"); if (n === 15) { a.dice(`¡Aterrizando en ${ciudad()}!`); a.gana(1.6); } } });
          nub.forEach(c => { c.position.z += v * .95 * dt; if (c.position.z > 3 && c.position.z < 50) c.position.z = 99; if (Math.abs(c.position.z) < .8 && golpe <= 0 && Math.hypot(c.position.x - av.position.x, c.position.y - av.position.y) < 1.15) { golpe = .8; Son.ruido(.4, .5, 400); a.sacude(.25); a.dice("¡Turbulencia!"); } });
        }
      };
    }
  },

  /* Puntería de feria con corchos */
  feria: {
    titulo: "Puntería de feria", como: "Toca lo que quieras tumbar. Tienes que darle a 12.", total: 12, teclado: false,
    crear(a) {
      a.encuadrar(V(0, 2.9, 10), V(0, 2.35, 0), 8, 7.4);
      ponMalla(a, p => {
        p.caja("#7a4b33", 60, .2, 40, { y: -.9, z: -4 }).caja("#2b2a66", 9.4, 6, .3, { y: -.6, z: -1.5 }); for (let i = 0; i < 26; i++) estrella(p, "#ffe9a8", azar(.06, .14), { x: azar(-4.2, 4.2), y: azar(.2, 4.9), z: -1.32, m: "luz" });
        [.55, 1.95, 3.35].forEach((y, i) => p.caja("#c98b56", 9.4, .16, .8, { y, z: 0 }).caja(["#d92b4a", "#1f7a5c", "#2f6db5"][i], 9.4, .4, .08, { y: y - .28, z: .42 }));
        [-4.75, 4.75].forEach(x => p.caja("#d92b4a", 1.1, 6.4, 1.9, { x, y: -.7, z: -.2 }).caja("#fff3dc", .3, 6.4, 1.94, { x, y: -.7, z: -.2 }));
        for (let i = 0; i < 12; i++) p.caja(i % 2 ? "#fff3dc" : "#d92b4a", .92, .12, 2.6, { x: -5.06 + i * .92, y: 5.15, z: .4, rx: .28 }).cil(i % 2 ? "#fff3dc" : "#d92b4a", .46, .46, .1, { x: -5.06 + i * .92, y: 4.78, z: 1.68, rx: PI / 2, n: 18 });
        guirnalda(p, V(-5, 4.6, 1.8), V(5, 4.6, 1.8), 18, .3); p.caja("#a06a3f", 11, 1, 1.4, { y: -1.1, z: 3.2 }).caja("#c98b56", 11.4, .16, 1.7, { y: -.1, z: 3.2 });
        [[-3.6, "#ff8fd0"], [3.7, "#5bb8ff"]].forEach(([x, c]) => p.en({ x, y: .06, z: 3.1 }, () => p.esf(c, .4, { y: .4 }).esf(c, .3, { y: .95 }).esf(c, .11, { x: -.2, y: 1.2 }).esf(c, .11, { x: .2, y: 1.2 }).esf("#fff", .13, { y: .9, z: .24 }).esf("#2a1630", .04, { x: -.1, y: 1.02, z: .27, n: 8 }).esf("#2a1630", .04, { x: .1, y: 1.02, z: .27, n: 8 })));
      }, 1.2);
      const dibujo = [
        p => p.esf("#ffd23f", .36, { y: .34, sx: 1.25 }).esf("#ffd23f", .24, { x: .32, y: .78 }).cono("#ff8a3d", .1, .26, { x: .56, y: .76, rz: -PI / 2 }).esf("#2a1630", .045, { x: .39, y: .85, z: .2, n: 8 }).esf("#f0b52a", .2, { x: -.1, y: .4, z: .27, sx: 1.4, sy: .8, sz: .5 }),
        p => p.cil("#e9edf7", .32, .32, .86, { n: 22 }).cil("#d92b36", .33, .33, .46, { y: .2, n: 22 }).cil("#fff", .335, .335, .07, { y: .4, n: 22 }).cil("#c0c6d8", .28, .32, .06, { y: .85, n: 22 }),
        p => p.esf("#7a4fc0", .4, { y: .42 }).cil("#ffd35c", .1, .12, .14, { y: .8, m: "oro" }).aro("#ffd35c", .39, .03, { y: .42, rx: PI / 2, m: "oro" }).esf("#fff", .09, { x: -.15, y: .58, z: .3 })];
      const bl = []; dibujo.forEach((d, f) => { for (let i = 0; i < 5; i++) { const g = new T.Group(); g.add(pz(d).malla()); g.position.set(-4.4 + i * 1.9 + f * .5, [.71, 2.11, 3.51][f], 0); if (f === 1) g.scale.x = 1; a.esc.add(g); bl.push({ g, v: [.95, -1.25, 1.55][f], c: ["#ffd23f", "#e9edf7", "#a98bff"][f], cae: 0 }); } });
      const rifle = new T.Group(); rifle.position.set(0, .35, 5.1); a.esc.add(rifle); rifle.add(pz(p => p.cil("#6a7090", .09, .1, 1.9, { rx: -PI / 2 }).cil("#ffd35c", .13, .13, .12, { z: -1.8, rx: -PI / 2, m: "oro" }).caja("#8a4f2e", .2, .24, 1.2, { y: -.2, z: .15 }).caja("#8a4f2e", .2, .42, .6, { y: -.38, z: .8 })).malla());
      const mira = ponMalla(a, p => p.aro("#fff", .42, .035, { m: "luz" }).aro("#fff", .06, .05, { m: "luz" })); mira.position.set(0, 2.5, .8);
      const corcho = ponMalla(a, p => p.cil("#e0a56b", .09, .12, .24, { rx: PI / 2, y: 0 })); corcho.visible = false; const pl = new T.Plane(V(0, 0, 1), 0), fin = V(0, 2.4, 0); let v = null, n = 0, t = 0, golpe = 0, fallos = 0;
      const apunta = p => { a.rayo(p).intersectPlane(pl, fin); mira.position.set(fin.x * .93, fin.y * .97 + .05, .8); };
      return {
        bl, move: apunta, down(p) { if (v || n >= 12) return; apunta(p); v = { t: 0, a: fin.clone() }; golpe = 1; Son.pop(); Son.ruido(.12, .3, 1400); },
        update(dt) {
          t += dt; golpe = Math.max(0, golpe - dt * 5); rifle.lookAt(vv0.set(-fin.x * 1, .7 - fin.y, 10.2)); rifle.position.z = 5.1 + golpe * .3; mira.scale.setScalar(1 + Math.sin(t * 5) * .05 + golpe * .3);
          bl.forEach(b => { b.g.position.x += b.v * dt; if (Math.abs(b.g.position.x) > 4.9) b.g.position.x -= Math.sign(b.v) * 9.6; if (b.cae > 0) { b.cae -= dt; b.g.children[0].rotation.x = -Math.min(1, (2.4 - b.cae) * 6, Math.max(0, b.cae * 4)) * PI / 2; } else b.g.children[0].rotation.z = Math.sin(t * 4 + b.g.position.x) * .06; });
          if (!v) return; v.t += dt / .14; const k = Math.min(1, v.t); corcho.visible = true; corcho.position.set(v.a.x * k, .5 + (v.a.y - .5) * k + Math.sin(k * PI) * .15, 3.2 * (1 - k) + .3); if (k < 1) return;
          corcho.visible = false; const b = bl.filter(b => b.cae <= 0).map(b => [Math.hypot(b.g.position.x - v.a.x, b.g.position.y + .45 - v.a.y), b]).sort((x, y) => x[0] - y[0])[0]; v = null;
          if (b && b[0] < .78) { b[1].cae = 2.4; n++; a.progreso(n); Son.bien(n); Son.ruido(.15, .35, 2200); a.chispa(b[1].g.position.clone().add(V(0, .5, .3)), [b[1].c, "#fff"], 26, 4); if (n === 1) a.dice("¡Le diste!"); if (n === 6) a.dice("¡Qué puntería!"); if (n === 12) { a.dice("¡Tumbaste todo!"); a.sacude(.3); Son.gana(); a.gana(1.5); } }
          else if (++fallos % 4 === 0) a.dice("¡Uy, casi!");
        }
      };
    }
  },

  /* Caminar en puntitas sin despertar al bebé */
  puntitas: {
    titulo: "No despiertes al bebé", como: "Mantén presionado para caminar en puntitas. Si se mueve, ¡quieto!", total: 1, teclado: true,
    crear(a) {
      a.encuadrar(V(0, 3.4, 10), V(0, 1.6, 0), 8, 5.6); a.luz(.72);
      ponMalla(a, p => {
        p.caja("#7a5470", 30, .2, 26, { y: -.2, z: 7 }).caja("#4a3f86", 26, 8, .3, { z: -3.4 }); for (let i = 0; i < 26; i++) p.caja("#54489a", .06, 8, .02, { x: -12.5 + i, z: -3.23 }); p.caja("#fff", 26, .3, .1, { z: -3.2 });
        p.caja("#fff", 2.6, 2.4, .1, { x: 0, y: 3, z: -3.2 }).caja("#1d2a6b", 2.3, 2.1, .12, { x: 0, y: 3.15, z: -3.18 }).caja("#fff", .08, 2.1, .14, { y: 3.15, z: -3.17 }).esf("#ffe9a8", .42, { x: .55, y: 4.4, z: -3.05, sz: .1, m: "luz" }); [[-.7, 4.7], [-.5, 3.6], [.7, 3.5]].forEach(([x, y]) => p.esf("#fff", .04, { x, y, z: -3.08, m: "luz" }));
        p.caja("#c98b56", 1.7, 3.4, .12, { x: -6.2, z: -3.1 }).caja("#2a1b4a", 1.4, 3.2, .14, { x: -6.2, z: -3.08 }); p.en({ x: 6.2, z: -.9, s: 1.55 }, () => cama(p));
        p.aro("#ff8f7e", .01, .01).cil("#ff8fa0", 3, 3, .03, { z: .4, sz: .5, n: 36 }).cil("#ffc0b8", 2.3, 2.3, .04, { z: .4, sz: .5, n: 36 });
        [[-3.4, 1.8, "#ffd35c"], [2.7, 1.9, "#4fd6a7"], [4, 2.4, "#ff5b5b"]].forEach(([x, z, c]) => p.caja(c, .4, .4, .4, { x, z, ry: x })); p.cil("#fff", .05, .16, 1.3, { x: 3.4, z: -2.6 }).cono("#ffe0a0", .5, .6, { x: 3.4, z: -2.6, y: 1.2, m: "luz" }).halo("#ffd08a", 3.4, 1.6, -2.4);
      }, 4);
      const cu = ponMalla(a, p => cuna(p, { s: 1.5, ry: -.0 })); cu.position.set(0, .1, -1.1);
      const ojos = ponMalla(a, p => [-1, 1].forEach(l => p.esf("#fff", .16, { x: l * .19 }).esf("#2a1630", .09, { x: l * .19, z: .11 }))); ojos.position.set(-.42, 1.75, .1); ojos.visible = false;
      const o = a.quien, yo = ponMalla(a, p => { muneco(p, { ...o, ropa: "#7fa2ff", pantalon: "#6f92ee" }); const c = ((o.alto || 1) * 1.03 + .57) * (o.s || 1); p.cono("#7fa2ff", .4, .75, { y: c, rz: .5 }).esf("#fff", .11, { x: -.36, y: c + .62 }); }); yo.position.set(-6, 0, 1.7);
      const zz = a.globo(); let t = 0, anda = false, est = 0, tm = 2, x = -6, sus = 0, fin = false, paso = 0;
      const nx = () => [["zzz…", 0, 1.3 + Math.random() * 1.7], ["¿mmm?", 1, .75], ["", 2, 1.2]];
      return {
        get est() { return est; }, down() { anda = true; }, up() { anda = false; },
        update(dt) {
          t += dt; tm -= dt; if (tm <= 0 && !fin) { est = (est + 1) % 3; tm = nx()[est][2]; if (est === 1) Son.caja("D4", 0, .5, .12); if (est === 2) Son.caja("A5", 0, .4, .1); }
          zz(cu.position.x - .4, 2.75, .2, est === 2 ? "¿Quién anda ahí?" : nx()[est][0]); ojos.visible = est === 2; ojos.scale.y = est === 2 ? fijar((1.2 - tm) * 8, .1, 1) : 1; cu.rotation.z = est === 1 ? Math.sin(t * 24) * .05 : Math.sin(t * 1.5) * .02;
          sus -= dt; const cam = anda && sus <= 0 && !fin;
          if (cam) { x += dt * 1.45; paso += dt; if (paso > .34) { paso = 0; Son.caja("C3", 0, .12, .08); } if (est === 2 && tm < 1.02) { sus = 1; x = Math.max(-6, x - 1.7); Son.ups(); a.dice("¡Shhh! Casi se despierta"); a.sacude(.15); } }
          yo.position.x += (x - yo.position.x) * Math.min(1, dt * (sus > 0 ? 6 : 20)); yo.position.y = cam ? Math.abs(Math.sin(t * 9)) * .16 : 0; yo.rotation.y = fin ? 0 : cam ? 1 : .25; yo.rotation.z = cam ? Math.sin(t * 9) * .07 : 0; yo.scale.y = cam ? 1.07 : 1;
          a.sigue(fijar(yo.position.x, -3.6, 3.6)); a.progreso(fijar((x + 6) / 10.4, 0, 1));
          if (x > 4.4 && !fin) { fin = true; est = 0; tm = 99; yo.rotation.z = 0; a.dice("¡Lo lograste! A dormir"); Son.gana(); a.gana(1.8); }
        }
      };
    }
  },

  /* Llevar las ovejas al corral */
  ovejas: {
    titulo: "Las ovejas", como: "Mueve a tu muñeco con el dedo. Las ovejas se apartan: arréalas hasta el corral.", total: 6,
    crear(a) {
      a.encuadrar(V(0, 11, 10.5), V(0, 0, -.7), 8.4, 11);
      const cerca = (p, A, B) => { const n = Math.max(1, Math.round(A.distanceTo(B) / .8)); for (let i = 0; i <= n; i++) { const q = A.clone().lerp(B, i / n); p.caja("#fff3dc", .15, .85, .15, { x: q.x, z: q.z }).cono("#fff3dc", .11, .16, { x: q.x, y: .85, z: q.z, n: 4, ry: PI / 4 }); } [.3, .6].forEach(y => barra(p, "#fff3dc", V(A.x, y, A.z), V(B.x, y, B.z), .05)); };
      ponMalla(a, p => {
        p.caja("#68a854", 60, .2, 50, { y: -.2, z: -6 }); for (let i = 0; i < 90; i++) p.cono(["#7dbb62", "#5b9a4a"][i % 2], .07, .24, { x: azar(-9, 9), z: azar(-9, 7), n: 4 }); for (let i = 0; i < 26; i++) { const x = azar(-8, 8), z = azar(-2, 7); p.esf(["#fff", "#ffd35c", "#ff8fb0"][i % 3], .08, { x, y: .16, z, n: 8 }); }
        p.cil("#caa66a", 2.2, 2.3, .05, { z: -4.7, sx: 1, sz: .8, n: 26 }); cerca(p, V(-2.1, 0, -3.1), V(-2.1, 0, -6.2)); cerca(p, V(-2.1, 0, -6.2), V(2.1, 0, -6.2)); cerca(p, V(2.1, 0, -6.2), V(2.1, 0, -3.1));
        [-2.1, 2.1].forEach(x => p.cil("#8a4f2e", .13, .15, 2.1, { x, z: -3.1 })); p.caja("#8a4f2e", 4.6, .2, .2, { y: 2.05, z: -3.1 }); guirnalda(p, V(-2.1, 2, -3), V(2.1, 2, -3), 12, .35);
        [[-5.6, -5, 1.5], [5.7, -5.4, 1.7], [-6.2, 1, 1.3], [6.2, 2, 1.4], [-3.8, -8, 1.6], [3.6, -8.4, 1.5]].forEach(([x, z, s]) => arbolCalle(p, x, z, s)); p.caja("#c9953f", .9, .6, .6, { x: -1.3, z: -5.5, ry: .2 });
      }, 1);
      // quien juega lleva el cayado y su mascota le sigue
      const ja = ponMalla(a, p => { muneco(p, a.quien); p.en({ x: .53, z: .17, rx: .06 }, () => { barra(p, "#8a4f2e", V(0, .04, 0), V(0, 1.62, 0), .035, { n: 8 }); p.aro("#8a4f2e", .16, .035, { x: -.16, y: 1.62, arco: PI * 1.15, n: 16 }).esf("#d92b4a", .06, { y: 1.3 }); }); }), de = V(0, 0, 4), pl = new T.Plane(V(0, 1, 0), 0); ja.position.set(0, 0, 4); ja.rotation.y = .25;
      const ol = ponMalla(a, p => mascota(p, 0, { s: .95 })); ol.position.set(1.2, 0, 4.5); ol.rotation.y = -.3; const gira = (g, x, z, k) => { const r = Math.atan2(x, z); g.rotation.y += Math.atan2(Math.sin(r - g.rotation.y), Math.cos(r - g.rotation.y)) * Math.min(1, k); };
      const ov = [[-2.6, .6], [2.4, .9], [-.9, 1.7], [1.1, 2.3], [-3, 2.7], [3, -1]].map(([x, z], i) => { const g = ponMalla(a, p => oveja(p, 0, 0, 0, 1.05)); g.position.set(x, 0, z); g.rotation.y = i; return { g, v: V(), d: 0, f: i * 1.7 }; });
      const W = () => Math.min(4, 4.1 * Math.max(.95, a.cam.aspect)), lleva = p => { const q = V(); if (a.rayo(p).intersectPlane(pl, q)) de.set(fijar(q.x, -4.2, 4.2), 0, fijar(q.z, -2.7, 5)); }; let n = 0, t = 0;
      return {
        ov, de, ja, down: lleva, move: lleva,
        update(dt) {
          t += dt; const m = de.clone().sub(ja.position); m.y = 0; const dd = m.length(), anda = dd > .08 && n < 6; if (anda) { if (dd > .2) gira(ja, m.x, m.z, dt * 11); ja.position.add(m.multiplyScalar(Math.min(1, dt * 6.6 / dd))); }
          ja.position.y = n === 6 ? Math.abs(Math.sin(t * 7)) * .3 : anda ? Math.abs(Math.sin(t * 11)) * .1 : 0; ja.rotation.z = anda ? Math.sin(t * 11) * .05 : 0; if (n === 6) gira(ja, 0, 1, dt * 5);
          const s1 = ja.position.clone().sub(ol.position); s1.y = 0; const d1 = s1.length(), corre = d1 > 1.35; if (corre) { gira(ol, s1.x, s1.z, dt * 12); ol.position.add(s1.multiplyScalar(Math.min(1, dt * Math.min(7.5, (d1 - 1.15) * 6) / d1))); } ol.position.y = corre ? Math.abs(Math.sin(t * 15)) * .13 : 0;
          ov.forEach((o, i) => {
            const g = o.g, P = g.position;
            if (o.d) { const L = o.d, k = L.clone().sub(P); k.y = 0; o.v.lerp(k.length() > .1 ? k.normalize().multiplyScalar(2) : V(), Math.min(1, dt * 6)); }
            else {
              const s = P.clone().sub(ja.position); s.y = 0; const d = s.length(), meta = V(0, 0, P.z > -2.7 && Math.abs(P.x) > 1.4 ? -2.4 : -5).sub(P); meta.y = 0; const w = V();
              if (d < 2.3) { s.normalize(); w.copy(s).multiplyScalar(1).add(meta.normalize().multiplyScalar(.85)).normalize().multiplyScalar(1.5 + (2.3 - d) * 2.1); } else w.set(Math.sin(t * .5 + o.f * 3), 0, Math.cos(t * .4 + o.f * 2)).multiplyScalar(.28);
              ov.forEach((q, j) => { if (j !== i && !q.d) { const e = P.clone().sub(q.g.position); e.y = 0; const l = e.length(); if (l < 1.05 && l > .001) w.add(e.multiplyScalar((1.05 - l) * 3 / l)); } }); o.v.lerp(w, Math.min(1, dt * 7));
            }
            P.x += o.v.x * dt; P.z += o.v.z * dt;
            if (!o.d) { P.x = fijar(P.x, -W(), W()); P.z = Math.min(P.z, 4.4); if (P.z < -2.75 && Math.abs(P.x) > 1.65) P.z = -2.75; if (P.z < -3.35) { o.d = V(-1.2 + (n % 3) * 1.2, 0, n < 3 ? -5.4 : -4.2); n++; a.progreso(n); Son.bien(n); Son.bee(); a.chispa(P.clone().add(V(0, 1, 0)), ["#fff", "#ffd35c", "#ff8fb0"], 24, 4); if (n === 1) a.dice("¡Una adentro!"); if (n === 4) a.dice("¡Qué bien arreas!"); if (n === 6) { a.dice("¡Todas a dormir!"); Son.gana(); a.gana(1.8); } } }
            const q = Math.hypot(o.v.x, o.v.z); if (q > .12) { const r = Math.atan2(-o.v.z, o.v.x); g.rotation.y += Math.atan2(Math.sin(r - g.rotation.y), Math.cos(r - g.rotation.y)) * Math.min(1, dt * 8); } P.y = q > .7 ? Math.abs(Math.sin(t * 13 + o.f)) * .16 : 0;
          });
        }
      };
    }
  },

  /* Tejer una bufanda para alguien que tiene frío */
  bufanda: {
    titulo: "La bufanda", get como() { return "Alguien tiene frío. Toca la lana del color que sigue en el patrón."; }, total: 16,
    crear(a) {
      a.encuadrar(V(0, 2.7, 10), V(0, 1.85, 0), 6.6, 8.3); const [A, Z, R] = JUEGO.coloresBufanda || ["#ffcb2e", "#2f62d9", "#dd2b3b"], PAT = [...Array(4)].flatMap(() => [A, A, Z, R]);
      ponMalla(a, p => {
        p.caja("#9a5f4a", 40, .2, 20, { y: -1, z: 0 }).caja("#6f3f5f", 40, 14, .3, { y: -2, z: -3.4 }); for (let i = 0; i < 34; i++) p.caja("#7b4a6b", .1, 14, .04, { x: -16 + i, y: -2, z: -3.22 });
        p.en({ x: 1.9, y: 2.9, z: -3.1 }, () => { p.caja("#fff3dc", 2.9, 2.9, .12).caja("#26357a", 2.55, 2.55, .14, { y: .17 }); for (let i = 0; i < 22; i++) p.esf("#fff", .05, { x: azar(-1.2, 1.2), y: azar(.3, 2.6), z: .08, n: 6 }); p.caja("#1b2354", .4, 1.5, .03, { x: -.5, y: .18, z: .08 }).cono("#1b2354", .3, .5, { x: -.5, y: 1.68, z: .06, sz: .15 }).cil("#ffe9a8", .13, .13, .03, { x: -.5, y: 1.4, z: .1, rx: PI / 2, m: "luz" }).caja("#1b2354", 1.4, .7, .03, { x: .5, y: .18, z: .07 }).caja("#fff3dc", .1, 2.55, .16, { y: .17 }).caja("#fff3dc", 2.55, .1, .16, { y: 1.4 }); });
        p.cil("#b98a5a", 3.4, 3.5, .06, { y: -.83, z: 1, sz: .6, n: 40 });
        p.en({ x: -2.55, z: -.2 }, () => { p.caja("#fff3dc", .62, 4.3, .06, { y: .02 }); PAT.forEach((c, i) => p.caja(c, .44, .225, .06, { y: .17 + i * .25, z: .03 })); });
      }, 1);
      const tj = new T.Group(); tj.position.set(-.75, 4.05, 0); a.esc.add(tj); const tela = new T.Group(); tj.add(tela);
      const ag = [-1, 1].map(l => { const g = new T.Group(); g.add(pz(p => { barra(p, "#c98b56", V(-1.5 * l, .55, 0), V(1.35 * l, -.05, .1), .055); p.esf("#d92b4a", .13, { x: -1.5 * l, y: .55 }); }).malla()); tj.add(g); return g; });
      const bola = [A, Z, R].map((c, i) => { const g = ponMalla(a, p => { p.esf(c, .56, { n: 22 }); const o = "#" + new T.Color(c).multiplyScalar(.8).getHexString(); for (let k = 0; k < 7; k++) p.aro(o, .555, .028, { rx: k * .45, ry: k * .8, n: 30 }); }); g.position.set(-1.75 + i * 1.75, -.15, 2.1); g.userData.c = c; return g; });
      const sb = a.otro, frio = ponMalla(a, p => muneco(p, { ...sb, bufanda: 0 })), feliz = ponMalla(a, p => { muneco(p, { ...sb, bufanda: [A, Z, R] }); }); [frio, feliz].forEach(g => { g.position.set(1.85, -.8, .3); g.rotation.y = -.25; }); feliz.visible = false;
      const flecha = ponMalla(a, p => p.cono("#fff", .15, .32, { rz: -PI / 2, m: "luz" })); const zz = a.globo(); let n = 0, t = 0, clic = 0, pista = 0, baja = 0;
      const fila = c => { const g = pz(p => { const o = "#" + new T.Color(c).multiplyScalar(.86).getHexString(); for (let i = 0; i < 7; i++) [-1, 1].forEach(l => p.esf(l > 0 ? c : o, .075, { x: -.72 + i * .24 + l * .055, sy: 1.75, sz: .8, rz: l * -.5, n: 10 })); if (!n) for (let i = 0; i < 9; i++) p.cil(c, .022, .022, .34, { x: -.76 + i * .19, y: -.45, n: 6 }); }).malla(); g.position.y = n * .21; tela.add(g); };
      return {
        PAT, bola, down(p) {
          if (n >= 16) return; const r = a.rayo(p), b = bola.map(g => [r.distanceToPoint(g.position), g]).sort((x, y) => x[0] - y[0])[0]; if (b[0] > .95) return;
          b[1].userData.b = 1; if (b[1].userData.c !== PAT[n]) { Son.ups(); pista = 1.6; a.dice("Mira el patrón"); return; }
          fila(PAT[n]); n++; clic = 1; a.progreso(n); Son.bien(n % 8); Son.ruido(.05, .25, 3000); Son.ruido(.05, .2, 3400, .1); if (n === 8) a.dice("¡Vas en la mitad!");
          if (n === 16) { a.dice("¡Ya no tengo frío!"); Son.gana(); feliz.visible = true; frio.visible = false; a.chispa(V(1.85, 1.6, .8), [A, Z, R], 80, 5); a.gana(2.4); }
        },
        update(dt) {
          t += dt; clic = Math.max(0, clic - dt * 4); pista = Math.max(0, pista - dt); baja += ((n - 1) * .21 - baja) * Math.min(1, dt * 9); tela.position.y = -.2 - Math.max(0, baja); ag.forEach((g, i) => g.rotation.z = (i ? 1 : -1) * (clic * .28 + Math.sin(t * 2) * .02));
          flecha.position.set(-3.05, .29 + Math.min(n, 15) * .25, 0); flecha.position.x += Math.sin(t * 6) * .05; flecha.visible = n < 16;
          bola.forEach((g, i) => { g.userData.b = Math.max(0, (g.userData.b || 0) - dt * 3); g.rotation.y += dt * (.3 + g.userData.b * 9); g.position.y = -.15 + Math.abs(Math.sin((pista && g.userData.c === PAT[n] ? 1 : 0) * t * 8)) * .35 + g.userData.b * .15; });
          frio.position.x = 1.85 + Math.sin(t * 42) * .022; feliz.position.y = -.8 + Math.abs(Math.sin(t * 6)) * .2; zz(1.85, 1.75, .3, n >= 16 ? "¡Gracias!" : n > 8 ? "¡Ya casi!" : "¡Brrr!");
        }
      };
    }
  },

  /* Encontrar a las mascotas escondidas */
  escondidas: {
    titulo: "¿Dónde se escondieron?", get como() { return `${nomMascota(0)} y ${nomMascota(1).replace("Una", "una")} no se quedan quietos: tócalos apenas se asomen. Ojo con los gatos ajenos, que quitan un punto.`; }, total: 12, ayuda: 60,
    crear(a) {
      a.encuadrar(V(0, 4.8, 10.5), V(0, 1.3, -.8), 8.8, 7.6);
      ponMalla(a, p => { p.caja("#7fae62", 60, .2, 40, { y: -.2, z: -6 }).caja("#d6cede", 60, .06, 2.2, { y: -.02, z: 3.4 }); p.en({ z: -2.2, s: 1.25 }, () => casaClasica(p, 0, { c: "#cf6a4a", techo: "#7c4a3c", puerta: "#2f6db5", marco: "#fff3dc", balcon: 1 })); p.en({ z: -5.4 }, () => { edificio(p, -5.8, 3.6, 5.6, "#a9503a"); edificio(p, 5.8, 3.6, 6.4, "#b5583b"); }); guirnalda(p, V(-5, 4.6, -2), V(5, 4.6, -2), 18, .8); for (let i = 0; i < 40; i++) p.cono("#6b9a52", .06, .2, { x: azar(-7, 7), z: azar(-3, 2.2), n: 4 }); }, 1);
      const mata = c => p => { [[-.45, .5, 0, .55], [.4, .55, 0, .6], [0, .85, -.05, .58], [-.15, .42, .3, .5], [.35, .38, .3, .45]].forEach(([x, y, z, r]) => p.roca(c, r, { x, y, z, d: 1 })); for (let i = 0; i < 9; i++) p.esf(["#ff5b7f", "#ffd35c", "#fff"][i % 3], .08, { x: Math.sin(i * 2.4) * .75, y: .4 + (i % 4) * .22, z: .62 - (i % 3) * .06, n: 8 }); };
      const LU = [
        [-3.35, -1.7, mata("#4f9a55")], [-1.15, -2.1, p => p.en({ s: 1.35 }, () => cajaRegalo(p, "#d92b4a", "#ffd35c"))], [1.15, -2.1, p => { p.cil("#c65d3b", .72, .5, 1, { n: 24 }).cil("#a84a2e", .78, .74, .16, { y: .92, n: 24 }); for (let i = 0; i < 7; i++) p.roca("#5dab62", .3, { x: Math.cos(i * .9) * .42, y: 1.2, z: Math.sin(i * .9) * .42, d: 1 }); }], [3.35, -1.7, mata("#5dab62")],
        [-2.3, .5, p => { p.caja("#8a5a3c", 1.7, 1.05, .8, { y: .12 }).caja("#d92b4a", 1.8, .12, .9, { y: 1.15 }); [-.5, .5].forEach(x => p.aro("#2c2745", .27, .06, { x, y: .3, z: .45, n: 18 })); for (let i = 0; i < 6; i++) p.esf("#c9853c", .17, { x: -.62 + i * .25, y: 1.36, z: .1 }); }], [.05, .75, p => { p.caja("#2f6db5", 1.15, .72, .85).caja("#fff", .2, .73, .87).caja("#4fd6a7", .95, .58, .75, { y: .72, ry: .15 }).caja("#ffd35c", .16, .59, .77, { y: .72, ry: .15 }); }], [2.35, .5, p => p.cil("#3f7a5c", .58, .5, 1.12, { n: 20 }).cil("#2f5f47", .64, .64, .12, { y: 1.1, n: 20 }).esf("#2f5f47", .5, { y: 1.18, sy: .35 }).caja("#fff", .5, .32, .04, { y: .5, z: .54 })]
      ].map(([x, z, f]) => { const g = ponMalla(a, f); g.position.set(x, 0, z); return { g, x, z, m: 0 }; });
      const al = ponMalla(a, p => muneco(p, a.quien)); al.position.set(0, 0, 3); al.scale.setScalar(.92);
      // las mascotas cambian de escondite cada vez que se asoman, y cada vez lo hacen más rápido
      const TOTAL = 12, bichos = ["mascota 1", "mascota 2", "gato", "gato negro"].map((q, i) => { const gt = i > 1, g = ponMalla(a, p => gt ? gato(p, i === 3, { s: 1.05 }) : mascota(p, i, { s: 1.05 })); if (gt) g.visible = false; return { g, q, i, gt, e: gt ? "fuera" : "casa", t: 0, L: null, cada: 0, D: 1, sale: 1.1 }; }), pe = bichos.slice(0, 2), gatos = bichos.slice(2);
      let n = 0, t = 0, fin = 0, traba = 0, malas = 0; const casita = i => V(i ? 1.15 : -1.15, 0, 3.15), asoma = () => Math.max(.54, 1.15 - n * .07) + Math.min(.4, malas * .04);
      const muda = b => { const l = LU.filter(q => q !== b.L && !bichos.some(o => o !== b && o.e === "oculta" && o.L === q)); b.antes = b.e === "oculta" ? { L: b.L, t } : null; b.L = l[Math.random() * l.length | 0]; b.e = "oculta"; b.D = asoma(); b.cada = .4 + Math.random() * (b.gt ? 1.7 : 1.15); b.ya = 0; }, visible = b => b.e === "oculta" && b.cada < -.06;
      pe.forEach(b => b.g.position.copy(casita(b.i))); a.dice("¡Se escaparon!");
      return {
        bichos, LU, visible, get n() { return n; }, down(p) {
          if (n >= TOTAL || t < traba) return; const r = a.rayo(p), l = LU.map(q => [r.distanceToPoint(V(q.x, .95, q.z)), q]).sort((x, y) => x[0] - y[0])[0]; if (l[0] > 1.15) return; const q = l[1]; q.m = 1;
          const b = bichos.find(x => visible(x) && x.L === q) || pe.find(x => x.e === "oculta" && x.antes?.L === q && t - x.antes.t < .22); traba = t + .32;
          if (!b) { malas++; Son.caja("D4", 0, .3, .1); Son.ruido(.15, .15, 900); a.dice(pe.some(x => x.antes?.L === q && t - x.antes.t < 1) ? "¡Se te fue!" : "Aquí no hay nadie"); return; }
          if (b.gt) { malas++; n = Math.max(0, n - 1); a.progreso(n); Son.barrido(720, 390, .4, .12); Son.ups(); a.dice("¡Miau! Ese es un gato"); a.chispa(V(q.x, 1.6, q.z + .3), ["#8a7f95", "#c9c2d2"], 18, 3); muda(b); return; }
          b.e = "vuelve"; b.t = 0; b.de = b.g.position.clone(); n++; malas = Math.max(0, malas - 2); a.progreso(n); Son.guau(b.i); Son.bien(n); a.chispa(V(q.x, 1.5, q.z + .4), ["#ffd35c", "#fff", "#ff8fb0"], 30, 4); a.dice(n === TOTAL ? "¡Aparecieron!" : n === 6 ? "¡Ahora van más rápido!" : `¡${nomMascota(b.i)}!`);
          if (n === TOTAL) { fin = 1.9; pe.forEach(x => { if (x !== b) { x.e = "vuelve"; x.t = 0; x.de = x.g.position.clone(); } }); gatos.forEach(x => { x.e = "fuera"; x.g.visible = false; }); }
        },
        update(dt) {
          t += dt; LU.forEach(l => { l.m = Math.max(0, l.m - dt * 1.8); l.g.rotation.z = Math.sin(l.m * 22) * .09 * l.m; }); al.position.y = n >= TOTAL ? Math.abs(Math.sin(t * 6)) * .18 : 0;
          if (fin > 0) { fin -= dt; if (fin <= 0) { Son.gana(); a.dice("¡En casa otra vez!"); a.chispa(V(0, 1.6, 3), ["#ffd35c", "#fff", "#ff8fb0"], 70, 5); a.gana(1.6); } }
          gatos.forEach((b, k) => { if (b.e === "fuera" && n < TOTAL && n >= (k ? 4 : 1)) { b.g.visible = true; muda(b); } });
          bichos.forEach(b => {
            b.t += dt; const g = b.g;
            if (b.e === "casa") { g.position.y = Math.abs(Math.sin(t * 9 + b.i)) * .09; if (n < TOTAL && (b.sale -= dt) <= 0) { b.e = "corre"; b.t = 0; b.de = g.position.clone(); } }
            else if (b.e === "corre") { const l = b.i ? 1 : -1, k = b.t / .7; g.rotation.y = l * PI / 2; g.position.set(b.de.x + l * k * 7, Math.abs(Math.sin(b.t * 16)) * .25, 3.15 - k); if (k >= 1) muda(b); }
            else if (b.e === "oculta") { b.cada -= dt; if (b.cada < -b.D) muda(b); const s = b.cada < 0 ? Math.sin(-b.cada / b.D * PI) : 0; if (b.cada < 0 && !b.ya) { b.ya = 1; b.gt ? Son.barrido(620, 480, .16, .04) : Son.guau(b.i); } g.rotation.y = 0; g.position.set(b.L.x, -.55 + Math.min(1, s * 1.7) * (n < 4 ? 1.25 : 1.1), b.L.z - .72); }
            else if (b.e === "vuelve") { const k = Math.min(1, b.t / .8), c = casita(b.i); g.position.lerpVectors(b.de, c, k); g.position.y = Math.abs(Math.sin(k * PI * 2)) * 1.1; g.rotation.y = 0; if (k >= 1) { b.e = "casa"; b.sale = .5; } }
          });
        }
      };
    }
  },

  /* Globos con animalitos adentro: fácil, para niños pequeños */
  globos: {
    titulo: "Los globos", como: "¡Toca los globos! Adentro hay animalitos.", total: 8,
    crear(a) {
      a.encuadrar(V(0, 3.4, 11), V(0, 2.7, 0), 7.8, 7.6);
      ponMalla(a, p => {
        p.caja("#7fbf6a", 60, .2, 40, { y: -.2, z: -6 }).cil("#8fcc78", 4.6, 4.6, .03, { z: .8, sz: .6, n: 44 }); for (let i = 0; i < 46; i++) p.esf(FIESTA[i % 5], .07, { x: azar(-7, 7), y: .1, z: azar(-4, 3.4), n: 6 });
        [[-7, 5, 4.6], [0, 7, 3.6], [7, 5, 5]].forEach(([x, r, h]) => p.cono("#5b9c58", r, h, { x, z: -12, n: 9, plano: 1 })); [-5, 5].forEach(x => arbolCalle(p, x, -2.6, 1.7)); guirnalda(p, V(-5, 5.6, -2.6), V(5, 5.6, -2.6), 20, .7);
      }, 1.2);
      const sam = ponMalla(a, p => muneco(p, { ...a.quien, s: .95 })); sam.position.set(0, 0, 1.2);
      const pato = p => p.esf("#ffd23f", .4, { y: .42, sx: 1.2 }).esf("#ffd23f", .28, { x: .1, y: .95, z: .12 }).cono("#ff8a3d", .11, .24, { x: .1, y: .92, z: .38, rx: PI / 2 }).esf("#2a1630", .045, { x: .0, y: 1.02, z: .37, n: 8 }).esf("#2a1630", .045, { x: .2, y: 1.02, z: .37, n: 8 }), cuac = () => [0, .16].forEach(t => Son.barrido(520, 330, .11, .1, "square", t)), miau = () => Son.barrido(720, 390, .4, .12);
      const BI = [[p => perro(p, "manchado"), () => Son.guau(0)], [pato, cuac], [p => oveja(p, 0, 0, -PI / 2, 1.05), () => Son.bee()], [p => gato(p, false), miau], [p => perro(p, "negro"), () => Son.guau(1)], [p => p.en({ s: .62 }, () => munecoNieve(p, 0, 0, 1)), () => Son.caja("C6", 0, .8, .14)], [p => gato(p, true), miau], [pato, cuac]];
      const CO = ["#ff5b5b", "#5bb8ff", "#ffd35c", "#4fd6a7", "#ff8fd0", "#a98bff", "#ff9d3d", "#5fe0e0"], LG = [[-2.5, 3.1], [0, 4.5], [2.5, 3.1], [-1.2, 2.9], [1.2, 2.9], [-2.6, 4.9], [2.6, 4.9], [0, 6]];
      const glo = LG.map(([x, y], i) => { const g = ponMalla(a, p => { p.esf(CO[i], .72, { sy: 1.15, n: 26 }).esf("#ffffff", .15, { x: -.26, y: .34, z: .56, sy: 1.5, n: 10 }).cono(CO[i], .13, .18, { y: -.95 }); barra(p, "#fff", V(0, -.92, 0), V(.08, -1.9, 0), .015); }); g.position.set(x, y, -i * .12); return { g, x, y, i, ya: 0 }; });
      const am = BI.map(([f], i) => { const g = ponMalla(a, f); g.visible = false; return { g, t: 0, de: V(), a: V((i - 3.5) * .92, 0, i % 2 ? 2.35 : -.35) }; }), dice = a.globo(); let n = 0, t = 0, salto = 0;
      return {
        glo, get n() { return n; }, down(p) {
          const l = glo.filter(b => !b.ya); if (!l.length) return; const r = a.rayo(p), b = l.sort((x, y) => r.distanceToPoint(x.g.position) - r.distanceToPoint(y.g.position))[0], m = am[b.i];
          b.ya = 1; b.g.visible = false; n++; salto = .9; a.progreso(n); Son.pop(); Son.bien(n); setTimeout(BI[b.i][1], 180); a.chispa(b.g.position.clone(), [CO[b.i], "#fff"], 46, 5); m.g.visible = true; m.t = 0; m.de.copy(b.g.position); if (n === 4) a.dice("¡Otro, otro!"); if (n === 8) { a.dice("¡Bravo!"); Son.gana(); a.chispa(V(0, 3, 1), FIESTA, 120, 6); a.gana(2.8); }
        },
        update(dt) {
          t += dt; salto = Math.max(0, salto - dt); glo.forEach(b => { b.g.position.x = b.x + Math.sin(t * .9 + b.i) * .22; b.g.position.y = b.y + Math.sin(t * 1.3 + b.i * 1.7) * .2; b.g.rotation.z = Math.sin(t + b.i) * .1; });
          am.forEach((m, i) => { if (!m.g.visible) return; m.t += dt; const k = Math.min(1, m.t / .9); m.g.position.lerpVectors(m.de, m.a, k); m.g.position.y = m.de.y * (1 - k * k) + (k >= 1 ? Math.abs(Math.sin(t * (n === 8 ? 8 : 4) + i)) * (n === 8 ? .45 : .12) : 0); m.g.rotation.y = (1 - k) * 7; });
          sam.position.y = n === 8 ? Math.abs(Math.sin(t * 7)) * .6 : Math.abs(Math.sin(salto * 7)) * .4; dice(0, 1.75, 1.2, n === 8 ? "¡Otra vez, otra vez!" : "");
        }
      };
    }
  },

  /* Atrapar lo que cae: buñuelos por defecto */
  lluvia: {
    titulo: "¡Llueve comida!", como: "Atrapa 20 bocados con el plato y esquiva las bolas de nieve.", total: 20,
    crear(a) {
      a.encuadrar(V(0, 3.6, 11.5), V(0, 3.35, 0), 7.6, 8.4);
      ponMalla(a, p => {
        p.caja("#dfe6f8", 60, .2, 40, { y: -.2, z: -6 }).caja("#3a3654", 60, .03, 3, { y: 0, z: -1.9 }); for (let i = 0; i < 9; i++) p.caja("#fff", 1, .035, .1, { x: -12 + i * 3, z: -1.9 });
        [["#a9483d", -5.1], ["#8f3b36", -2.9], ["#bd6a4a", 2.9], ["#a9483d", 5.1]].forEach(([c, x], k) => p.en({ x, z: -5.2, s: 1.12 }, () => adosada(p, c, k % 3))); p.en({ x: 0, z: -8.6, s: .85 }, () => torreReloj(p));
        [-3.9, 3.9].forEach(x => p.cil("#2c2745", .07, .1, 3, { x, z: -.9, n: 8 }).cil("#ffe4a3", .2, .14, .42, { x, y: 3, z: -.9, n: 6, m: "luz" }).cono("#2c2745", .28, .24, { x, y: 3.4, z: -.9, n: 6 }).halo("#ffbf6b", x, 3.2, -.7)); [[-4.4, 1.6, .7], [4.6, 1.3, .9]].forEach(([x, z, r]) => p.esf("#fff", r, { x, z, sy: .35 }));
      }, 1.3);
      const S = a.quien, sb = ponMalla(a, p => { muneco(p, S); const y = ((S.alto || 1) * 1.03 + .83) * (S.s || 1) + .12; p.cil("#ffffff", .85, .5, .14, { y, n: 30 }).aro("#5bb8ff", .8, .035, { y: y + .14, rx: PI / 2, n: 30 }); }), YP = ((S.alto || 1) * 1.03 + .83) * (S.s || 1) + .26, bun = p => p.roca("#d98a35", .3, { d: 2 }).roca("#e8a44e", .2, { x: .08, y: .12, z: .1, d: 1 });
      const pila = [...Array(9)].map((_, i) => { const g = pz(bun).malla(), k = i < 5 ? i : i - 5; g.position.set(Math.cos(k * (i < 5 ? 1.257 : 1.571)) * (i < 5 ? .42 : .22), YP + .16 + (i < 5 ? 0 : .34), Math.sin(k * (i < 5 ? 1.257 : 1.571)) * (i < 5 ? .3 : .18)); g.visible = false; sb.add(g); return g; });
      const nube = ponMalla(a, p => { p.esf("#fff", .95, { sx: 1.8, sy: .5 }).esf("#ffe3dc", .7, { x: 1.2, y: -.08, sy: .6 }).esf("#ffe3dc", .7, { x: -1.2, y: -.08, sy: .6 }); p.en({ y: .3, z: .1 }, () => muneco(p, a.otro)); p.en({ x: 1.05, y: .42, z: .3 }, () => { p.cil("#3a3550", .5, .42, .3, { n: 24 }); [[0, 0], [.2, .1], [-.2, .08], [.02, -.18]].forEach(([x, z]) => p.roca("#d98a35", .2, { x, y: .34, z, d: 1 })); }); }); nube.position.set(0, 5.1, -.3); nube.traverse(o => o.receiveShadow = false);
      const ol = ponMalla(a, p => mascota(p, 0, { s: 1.1 })); ol.position.set(3, 0, 1); const dice = a.globo();
      const cos = [...Array(14)].map((_, i) => { const nv = i > 8, g = ponMalla(a, nv ? p => p.roca("#f4f8ff", .36, { d: 2 }).roca("#cfdcf5", .24, { x: -.1, y: -.12, z: .08, d: 1 }) : bun); g.visible = false; return { g, nv }; });
      let n = 0, t = 0, de = 0, sal = 1, tapa = 0, frio = 0, ie = 0, meta = null, come = 0; const pinta = () => pila.forEach((g, i) => g.visible = i < Math.ceil(n / 20 * 9)), mov = p => de = fijar(p.x * Math.max(2.9, 3.4 * Math.min(1.5, a.cam.aspect)), -3, 3);
      return {
        cos, sb, get n() { return n; }, down: mov, move: mov,
        update(dt) {
          t += dt; frio -= dt; tapa = Math.max(0, tapa - dt * 4); come -= dt; const dx = fijar(de - sb.position.x, -9 * dt, 9 * dt); sb.position.x += dx; sb.rotation.z = fijar(-dx / dt * .018, -.16, .16) + (frio > 0 ? Math.sin(t * 50) * .04 : 0); sb.position.y = n >= 20 ? Math.abs(Math.sin(t * 7)) * .3 : -tapa * .08;
          nube.position.x = Math.sin(t * .8) * 2; nube.position.y = 5.1 + Math.sin(t * 2) * .1; dice(nube.position.x, 7.9, 0, n >= 20 ? "¡Se acabaron!" : t < 3 || t % 9 < 2.4 ? "¿Quién quiere más?" : "");
          if (n < 20 && (sal -= dt) <= 0) { sal = Math.max(.52, 1.02 - n * .028); const nv = ++ie % 4 === 0 && n > 1, c = cos.find(c => !c.g.visible && c.nv === nv); if (c) { const x0 = nube.position.x + .9, x = fijar((Math.random() - .5) * 5.8, -2.9, 2.9), d = Math.max(1.05, 1.6 - n * .03); Object.assign(c, { x0, x, d, t: 0 }); c.g.visible = true; Son.barrido(420, 620, .1, .04); } }
          for (const c of cos) if (c.g.visible) {
            c.t += dt; const k = c.t / c.d, y0 = 5.9, g = c.g; g.position.set(c.x0 + (c.x - c.x0) * Math.min(1, k), y0 + 5.2 * k - (y0 + 5.2 - YP) * k * k, .1); g.rotation.x += dt * 6; g.rotation.z += dt * 4;
            if (!c.ya && k >= .96 && g.position.y > YP - .35 && Math.abs(g.position.x - sb.position.x) < .92 && n < 20) {
              g.visible = false; tapa = 1; if (c.nv) { n = Math.max(0, n - 1); frio = 1; Son.ups(); Son.ruido(.2, .4, 2500); a.dice("¡Brrr! Menos uno"); a.chispa(g.position.clone(), ["#fff", "#cfe0ff"], 30, 4); } else { n++; Son.bien(n); a.chispa(g.position.clone(), ["#ffd35c", "#e8a44e"], 12, 3); if (n === 10) a.dice("¡Vas en la mitad!"); if (n === 20) { a.dice("¡Qué delicia!"); Son.gana(); a.chispa(V(sb.position.x, 3.4, .4), FIESTA, 90, 6); a.gana(2.2); } } a.progreso(n); pinta(); continue;
            }
            if (g.position.y < .3) { g.visible = false; if (!c.nv) { meta = g.position.x; come = 1.3; Son.guau(0); } else a.chispa(V(g.position.x, .3, .1), ["#fff"], 10, 2); }
          }
          if (meta != null) { const d = meta - ol.position.x; ol.rotation.y = Math.sign(d || 1) * PI / 2; ol.position.x += fijar(d, -8 * dt, 8 * dt); ol.position.y = Math.abs(Math.sin(t * 15)) * .15; if (Math.abs(d) < .1) meta = null; } else { ol.rotation.y += (0 - ol.rotation.y) * Math.min(1, dt * 5); ol.position.y = come > 0 ? Math.abs(Math.sin(t * 10)) * .1 : 0; }
        }
      };
    }
  }
};
const vv0 = V();
