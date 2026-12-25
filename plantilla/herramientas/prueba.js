/* Prueba el servidor con y sin base de datos (una base de mentira que responde como Neon): node herramientas/prueba.js */
const http = require("http"), assert = require("assert"), { REGALOS, SIN_REGALO } = require("../lib/regalos"), IDS = Object.keys(REGALOS), [A, B = A] = IDS, T = {}; let caido = false;
const base = http.createServer(async (q, r) => { let t = ""; for await (const c of q) t += c; if (caido) { r.statusCode = 500; return r.end("{}"); } const { query, params: [e, p, f] } = JSON.parse(t); let rows = []; T[e] ||= {}; if (/^select/.test(query)) rows = Object.entries(T[e]).map(([persona, fecha]) => ({ persona, fecha })); else if (/^insert/.test(query)) T[e][p] ||= f; r.end(JSON.stringify({ rows })); });
delete process.env.DATABASE_URL; delete process.env.POSTGRES_URL; delete process.env.JUEGO_ARCHIVO;
const s = http.createServer(require("../api/calle")).listen(0, "127.0.0.1", async () => {
  const u = `http://127.0.0.1:${s.address().port}/api/calle`, g = async (yo, tengo = "") => (await fetch(`${u}?yo=${yo}&tengo=${tengo}`)).json(), p = b => fetch(u, { method: "POST", body: typeof b === "string" ? b : JSON.stringify(b) });
  let j = await g(A); assert.deepEqual(j, { compartido: false, abiertos: {}, regalos: {} }); j = await (await p({ yo: A, tengo: [] })).json(); assert.deepEqual(Object.keys(j.regalos), [A]); if (B !== A) { j = await g(B, A); assert.ok(j.abiertos[A]); assert.deepEqual(j.regalos, {}, "nadie ve regalos antes de su reto"); }
  base.listen(0, "127.0.0.1", async () => {
    process.env.DATABASE_URL = `postgres://u:c@127.0.0.1:${base.address().port}/db`; process.env.VERCEL_ENV = "production";
    j = await g(A); assert.deepEqual(j, { compartido: true, abiertos: {}, regalos: {} }); j = await (await p({ yo: A })).json(); const f = j.abiertos[A]; assert.ok(REGALOS[A].titulo === j.regalos[A].titulo);
    if (B !== A) { j = await g(B); assert.ok(j.abiertos[A]); assert.deepEqual(j.regalos, {}); } for (const x of ["", "__proto__", "nadie"]) assert.deepEqual((await g(x)).regalos, {}); if (SIN_REGALO[0]) assert.equal(Object.keys((await g(SIN_REGALO[0])).regalos).length, 1);
    j = await (await p({ yo: A })).json(); assert.equal(j.abiertos[A], f, "la primera fecha se respeta"); for (const m of [{ yo: "nadie" }, { yo: "constructor" }, {}, { yo: 3 }, "roto{"]) assert.equal((await p(m)).status, 400);
    await Promise.all(IDS.map(yo => p({ yo }))); assert.equal(Object.keys((await g(A)).abiertos).length, IDS.length); caido = true; console.error = () => { }; assert.equal((await fetch(u)).status, 503);
    console.log("Servidor: todo pasa, con y sin base de datos"); process.exit(0);
  });
});
