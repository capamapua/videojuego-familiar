/* Deja todos los regalos sin abrir en la base de verdad. Sin "--si" solo muestra lo que hay.
   npx vercel env run -e production -- node herramientas/reinicia.js [--si] */
const a = require("../lib/almacen"); if (!a.url()) { console.log("No hay base de datos conectada"); process.exit(1); }
(async () => {
  const hay = await a.sql("select entorno, persona, fecha from regalos_abiertos order by fecha"); console.log("Abiertos:", hay.map(f => `${f.entorno} ${f.persona} ${f.fecha}`).join(", ") || "ninguno");
  if (process.argv.includes("--si")) { await a.sql("delete from regalos_abiertos where entorno = $1", ["production"]); console.log("Listo: todo quedó sin abrir en la versión publicada"); }
})().catch(e => { console.log("No pude:", e.message); process.exit(1); });
