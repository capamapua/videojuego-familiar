/* ============================================================
   LOS REGALOS. Este archivo vive en el servidor: el juego solo
   recibe un regalo cuando esa persona ya pasó su reto.
   cosa: "corazon" (mensaje), "tarjeta" (bono), "chaqueta", "aretes", "saltarin"
   tarjeta.dibujo: paquete, ropa, camisa, zapato, deporte, aromas, ajiaco
   voz: mp3 en public/voces; quien: quién habla. fotos: jpg en public/fotos.
   A las fotos y voces ponles letras al azar en el nombre (elvira-8f3k2q.jpg).
   OJO: nunca escribas aquí el código real de un bono. Cualquiera que
   entre con el nombre de otra persona lo podría ver.
   ============================================================ */
const CLAVE = "Misma Calle"; // la persona te la manda y tú le pasas el código real

const REGALOS = {
  elvira: { cosa: "corazon", color: "#e8405f", titulo: "Un abrazo guardado", texto: "Este abrazo es tuyo. Te lo entrego en persona apenas nos veamos.", vale: "Vale por un abrazo largo" },
  hernan: { cosa: "tarjeta", tarjeta: { tipo: "Cupón", lugar: "Almuerzo\ncon postre", valor: "", color: ["#1f7a5c", "#0f4f45"], dibujo: "ajiaco" }, titulo: "Hoy invito yo", texto: "Escoge el restaurante y llámame cuando llegue el café." },
  marta:  { cosa: "aretes", variante: "olas", viste: { aretes: 1 }, titulo: "Para que brilles", texto: "Los vi y pensé en ti." },
  andres: { cosa: "tarjeta", tarjeta: { tipo: "Tarjeta de regalo", lugar: "Deportes", valor: "$50", color: ["#3b66e0", "#1c2f8f"], dibujo: "deporte" }, titulo: "Para la próxima aventura", texto: "Escoge lo que te ponga en movimiento." },
  natalia: { cosa: "chaqueta", color: "#cdb88f", viste: { chaqueta: "#cdb88f" }, titulo: "Para cuando vengas al frío", texto: "Tráela puesta el día que me visites." },
  tomas:  { cosa: "saltarin", titulo: "¡A saltar!", texto: "Te ganaste una tarde de saltos.", vale: "Vale por una tarde en el parque" }
};
// personas de juego.js con sinRegalo: true. Ven los regalos que ya se abrieron
const SIN_REGALO = ["luna", "valentina"];

for (const id in REGALOS) if (REGALOS[id].tarjeta) REGALOS[id].tarjeta.clave = CLAVE;
module.exports = { REGALOS, SIN_REGALO };
