"use strict";
/* Habla con el servidor. Sin base de datos, este aparato recuerda quién ya abrió. */
const Cuadra = (() => {
  const K = "juego-abiertos"; let mem = [], compartido = false;
  const lista = () => { try { return JSON.parse(localStorage.getItem(K)) || []; } catch (_) { return mem; } }, guarda = l => { mem = l; try { localStorage.setItem(K, JSON.stringify(l)); } catch (_) { } };
  async function pide(u, o) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
    try { const r = await fetch(u, { ...o, signal: c.signal, cache: "no-store" }); if (!r.ok) throw new Error("servidor " + r.status); const j = await r.json(); compartido = !!j.compartido; if (!compartido && j.abiertos) guarda(Object.keys(j.abiertos)); return j; } finally { clearTimeout(t); }
  }
  const post = (u, b) => pide(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  return {
    get compartido() { return compartido; },
    lee: yo => pide(`api/calle?yo=${encodeURIComponent(yo || "")}&tengo=${lista().map(encodeURIComponent).join(",")}`),
    completa: yo => post("api/calle", { yo, tengo: lista() }),
    // solo sirven con herramientas/servidor.js, en tu computador
    async pruebaTodos(ids) { for (const yo of ids) await post("api/calle", { yo, tengo: lista() }); },
    async pruebaBorra() { guarda([]); await fetch("api/borra-local", { method: "POST" }); }
  };
})();
