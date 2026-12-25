/* Revisa que juego.js y regalos.js estén completos y no se contradigan: node herramientas/revisa.js */
const fs = require("fs"), path = require("path"), R = p => path.join(__dirname, "..", p), J = require("../public/juego.js"), { REGALOS, SIN_REGALO } = require("../lib/regalos");
const mal = [], ojo = [], lee = f => fs.readFileSync(R(f), "utf8"), claves = (f, a) => { const t = lee(f), i = t.indexOf(a), out = []; for (const m of t.slice(i, t.indexOf("\n};", i)).matchAll(/^  ([a-z_]+)(?:\(|: \{)/gm)) out.push(m[1]); return out; };
const retos = claves("public/retos.js", "const RETOS = {"), hitos = claves("public/modelos.js", "const HITOS = {"), casas = claves("public/modelos.js", "const CASAS_3D = {"), cosas = claves("public/modelos.js", "const COSAS = {"), P = Object.entries(J.personas), es = (v, l) => l.includes(v);
const lug = J.lugares.map(l => l.id); if (!lug.length || lug.length > 6) mal.push("Debe haber entre 1 y 6 lugares"); if (new Set(lug).size !== lug.length) mal.push("Hay lugares con el mismo id");
for (const l of J.lugares) {
  try { new Intl.DateTimeFormat("es", { timeZone: l.zona }); if (!l.zona) throw 0; } catch (_) { mal.push(`${l.nombre}: la zona horaria "${l.zona}" no existe`); }
  if (!es(l.paisaje, ["montana", "ciudad", "nieve", "playa", "campo"])) mal.push(`${l.nombre}: paisaje "${l.paisaje}" no existe`); if (l.monumento && !es(l.monumento, hitos)) mal.push(`${l.nombre}: monumento "${l.monumento}" no existe. Hay: ${hitos.join(", ")}`);
  if (!Object.values(J.casas).some(c => c.lugar === l.id)) mal.push(`${l.nombre}: no tiene ninguna casa`);
}
for (const [id, c] of Object.entries(J.casas)) { if (!es(c.lugar, lug)) mal.push(`Casa ${id}: el lugar "${c.lugar}" no existe`); if (c.estilo && !es(c.estilo, casas)) mal.push(`Casa ${id}: estilo "${c.estilo}" no existe. Hay: ${casas.join(", ")}`); const n = P.filter(([, p]) => p.casa === id).length; if (n > 6) mal.push(`Casa ${id}: tiene ${n} personas; el máximo es 6. Divídela en dos casas`); if (!n) ojo.push(`Casa ${id}: no vive nadie`); }
const nombres = {}, plano = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
for (const [id, p] of P) {
  if (!/^[a-z0-9_]+$/.test(id)) mal.push(`${id}: el id va en minúsculas, sin tildes ni espacios`); if (!p.nombre) mal.push(`${id}: falta el nombre`); if (!J.casas[p.casa]) mal.push(`${id}: la casa "${p.casa}" no existe`);
  if (p.reto && !es(p.reto, retos)) mal.push(`${id}: el reto "${p.reto}" no existe. Hay: ${retos.join(", ")}`); if (!p.reto && !p.sinRegalo) ojo.push(`${id}: no tiene reto; va a jugar "parejas"`); if (!p.ropa) mal.push(`${id}: falta el color de la ropa`);
  if (!p.sinRegalo && !REGALOS[id]) mal.push(`${id}: falta su regalo en lib/regalos.js`); if (p.sinRegalo && REGALOS[id]) mal.push(`${id}: dice sinRegalo pero tiene regalo`); if (!!p.sinRegalo !== SIN_REGALO.includes(id)) mal.push(`${id}: SIN_REGALO (lib/regalos.js) no coincide con juego.js`); if (p.bebe && !p.sinRegalo) mal.push(`${id}: un bebé necesita sinRegalo: true`);
  if (!p.bebe) for (const n of new Set([p.nombre, ...(p.alias || "").split(",")].map(plano).filter(Boolean))) { if (nombres[n]) ojo.push(`"${n}" sirve para ${nombres[n]} y ${id}: el juego les va a preguntar cuál es`); nombres[n] = id; }
}
if (!P.some(([, p]) => !p.sinRegalo)) mal.push("Nadie tiene regalo: la calle no se podría unir");
for (const m of Object.values(J.mascotas || {})) if (!J.casas[m.casa]) mal.push(`${m.nombre}: la casa "${m.casa}" no existe`);
const existe = (d, f, q) => { if (!fs.existsSync(R(`public/${d}/${f}`))) mal.push(`${q}: falta el archivo public/${d}/${f}`); else if (!/-[a-z0-9]{6,}\.\w+$/i.test(f)) ojo.push(`${q}: a ${f} le faltan letras al azar en el nombre`); };
for (const [id, r] of Object.entries(REGALOS)) { if (!J.personas[id]) mal.push(`Regalo de "${id}": esa persona no está en juego.js`); if (!es(r.cosa, cosas)) mal.push(`${id}: el regalo "${r.cosa}" no existe. Hay: ${cosas.join(", ")}`); if (r.cosa === "tarjeta" && !(r.tarjeta?.lugar && r.tarjeta?.color?.length === 2)) mal.push(`${id}: a la tarjeta le falta lugar o color`); if (!r.titulo || !r.texto) mal.push(`${id}: a su regalo le falta título o texto`); (r.fotos || []).forEach(f => existe("fotos", f, id)); if (r.voz) existe("voces", r.voz, id); }
if (J.fotoRompecabezas && !fs.existsSync(R("public/fotos/" + J.fotoRompecabezas))) mal.push("Falta la foto del rompecabezas");
for (const k of ["calle", "paraTodos", "saludo", "distancia", "juntos", "premio", "canje"]) if (!J.textos?.[k]) mal.push(`Falta textos.${k}`); if (!(J.km > 0)) mal.push("Falta km");
const h = lee("public/index.html"); if ((h.match(/<title>(.*?)<\/title>/) || [])[1] !== J.titulo || !h.includes(`<h1>${J.titulo}</h1>`) || !h.includes(`property="og:title" content="${J.titulo}"`)) mal.push("El título de index.html (title, og:title y h1) no es igual al de juego.js");
const pub = lee("public/juego.js"); if (/\b(calle|carrera|cra|cl|kr|avenida|av)\.? *\d+/i.test(pub) || /\b\d{7,}\b/.test(pub)) ojo.push("juego.js parece tener una dirección o un teléfono. Es público: quítalo");
ojo.forEach(t => console.log("Ojo:  " + t)); mal.forEach(t => console.log("MAL:  " + t)); console.log(mal.length ? `\n${mal.length} por arreglar` : `\nTodo bien: ${lug.length} lugares, ${Object.keys(J.casas).length} casas, ${P.length} personas, ${Object.keys(REGALOS).length} regalos`); process.exit(mal.length ? 1 : 0);
