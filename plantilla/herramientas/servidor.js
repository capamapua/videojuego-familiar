/* Para jugar en tu computador, igual que en internet: node herramientas/servidor.js [puerto] [--sin-base]
   El avance se guarda en un archivo temporal; con --sin-base se prueba como si no hubiera base de datos. */
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), pub = path.join(__dirname, "../public"), puerto = +process.argv.slice(2).find(a => /^\d+$/.test(a)) || 8140;
delete process.env.DATABASE_URL; delete process.env.POSTGRES_URL; // aquí nunca se toca la base de verdad
if (!process.argv.includes("--sin-base")) process.env.JUEGO_ARCHIVO = path.join(os.tmpdir(), `juego-local-${puerto}.json`);
const api = require("../api/calle"), tipo = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png" };
http.createServer((q, r) => {
  const u = new URL(q.url, "http://x").pathname; if (u === "/api/calle") return api(q, r);
  if (u === "/api/borra-local" && q.method === "POST") { if (process.env.JUEGO_ARCHIVO) fs.writeFileSync(process.env.JUEGO_ARCHIVO, "{}"); return r.end("{}"); }
  const f = path.join(pub, decodeURIComponent(u.endsWith("/") ? u + "index.html" : u)); if (!f.startsWith(pub + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.statusCode = 404; return r.end("no"); }
  r.setHeader("Content-Type", tipo[path.extname(f)] || "application/octet-stream"); r.setHeader("Cache-Control", "no-store"); fs.createReadStream(f).pipe(r);
}).listen(puerto, "127.0.0.1", () => console.log(`Listo: abre http://localhost:${puerto}`));
