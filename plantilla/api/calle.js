/* GET  /api/calle?yo=elvira&tengo=a,b -> quién ya abrió y, si "yo" ya pasó su reto, los regalos ya abiertos
   POST /api/calle {yo, tengo}       -> "yo" pasó su reto: se guarda y se entrega su regalo
   "tengo" solo cuenta cuando no hay base de datos: es lo que ese aparato ya abrió. */
const { REGALOS, SIN_REGALO } = require("../lib/regalos"), almacen = require("../lib/almacen");
const tiene = id => typeof id === "string" && Object.prototype.hasOwnProperty.call(REGALOS, id);
async function cuerpo(req) {
  if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  let t = ""; for await (const c of req) { t += c; if (t.length > 4000) throw new Error("muy largo"); } return JSON.parse(t || "{}");
}
module.exports = async (req, res) => {
  const di = (n, o) => { res.statusCode = n; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
  if (req.method !== "GET" && req.method !== "POST") return di(405, { error: "No se puede" });
  let yo, tengo;
  try { if (req.method === "POST") ({ yo, tengo } = await cuerpo(req)); else { const q = new URL(req.url, "http://x").searchParams; yo = q.get("yo"); tengo = (q.get("tengo") || "").split(","); } } catch (_) { return di(400, { error: "No entendí el mensaje" }); }
  if (req.method === "POST" && !tiene(yo)) return di(400, { error: "Esa persona no tiene regalo" });
  try {
    const compartido = almacen.compartido(), abiertos = {}, regalos = {}; let todo = {};
    if (compartido) { if (req.method === "POST") await almacen.marca(yo); todo = await almacen.lee(); }
    else for (const id of [...(Array.isArray(tengo) ? tengo : []), ...(req.method === "POST" ? [yo] : [])]) if (tiene(id)) todo[id] = "1";
    for (const id in REGALOS) if (todo[id]) abiertos[id] = todo[id];
    if (SIN_REGALO.includes(yo) || (tiene(yo) && abiertos[yo])) for (const id in abiertos) regalos[id] = REGALOS[id];
    di(200, { compartido, abiertos, regalos });
  } catch (e) { console.error(e); di(503, { error: "La base de datos no responde" }); }
};
