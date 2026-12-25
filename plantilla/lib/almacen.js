/* Dónde se guarda quién abrió su regalo: una tablita persona -> fecha.
   Con base de datos (Neon, por su dirección web) todos ven el mismo avance.
   Sin base de datos, cada aparato guarda el suyo. En tu computador usa un archivo. */
const fs = require("fs");
const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL, donde = () => process.env.VERCEL_ENV || "local"; // las pruebas no se mezclan con la de verdad
const archivo = () => process.env.JUEGO_ARCHIVO, leeArchivo = () => { try { return JSON.parse(fs.readFileSync(archivo(), "utf8")); } catch (_) { return {}; } };
async function sql(query, params = []) {
  const u = new URL(url()), local = u.hostname === "127.0.0.1", a = local ? `http://${u.host}/sql` : `https://${u.hostname.replace(/^[^.]+/, "api")}/sql`;
  const r = await fetch(a, { method: "POST", headers: { "Neon-Connection-String": url(), "Content-Type": "application/json" }, body: JSON.stringify({ query, params }), signal: AbortSignal.timeout(10000) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error("Base de datos " + r.status + " " + (j.code || "") + " " + (j.message || "")); return j.rows || [];
}
// la tabla se crea sola la primera vez
let tabla; const lista = () => tabla ||= sql("create table if not exists regalos_abiertos (entorno text not null, persona text not null, fecha text not null, primary key (entorno, persona))").catch(e => { tabla = null; if (!/ (23505|42P07) /.test(e.message)) throw e; });
exports.sql = sql; exports.url = url;
exports.compartido = () => !!(url() || archivo());
exports.lee = async () => {
  if (url()) { await lista(); return Object.fromEntries((await sql("select persona, fecha from regalos_abiertos where entorno = $1", [donde()])).map(f => [f.persona, f.fecha])); }
  return leeArchivo();
};
exports.marca = async id => { // la primera fecha es la que vale
  const ya = new Date().toISOString();
  if (url()) { await lista(); await sql("insert into regalos_abiertos (entorno, persona, fecha) values ($1, $2, $3) on conflict do nothing", [donde(), id, ya]); return; }
  const o = leeArchivo(); o[id] ||= ya; fs.writeFileSync(archivo(), JSON.stringify(o));
};
