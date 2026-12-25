/* ============================================================
   EL JUEGO: títulos, lugares, casas y personas.
   Esto lo puede ver cualquiera que abra el link: no pongas aquí
   direcciones, apellidos, teléfonos ni códigos.
   Los regalos van en lib/regalos.js, en el servidor, para que
   nadie los vea antes de tiempo.
   Esta familia es inventada: cámbiala por la tuya.
   ============================================================ */
const JUEGO = {
  tema: "navidad",                  // "navidad" (árbol, coronas) o "fiesta" (globos): cumpleaños, grados, aniversarios…
  cancion: "noche",                 // canción del final: "noche" (Noche de paz), "cumple" o "alegre"
  fecha: { mes: 12, dia: 25, hoy: "ya es Navidad" }, // el día de la celebración, o null
  titulo: "La misma calle",         // igual al de index.html
  firma: "Con amor, Valentina",
  km: 8000,                         // distancia en línea recta entre los dos lugares más lejanos

  textos: {
    calle: "Nuestra calle", paraTodos: "Para todos", saludo: "¡Feliz Navidad!",
    distancia: "entre nosotros", juntos: "Ya estamos juntos",
    premio: "Pasaste el reto. Ahora a ver cómo les va a los demás.",       // para quien juega sin regalo
    canje: "Mándanos una captura de pantalla con la palabra clave"        // va en los bonos, antes de la palabra clave
  },

  carta: {
    titulo: "Una carta para todos",
    texto: ["Este año nos tocó de lejos, así que nos imaginé viviendo en la misma calle.", "Cada vez que alguien abre su regalo, los pedazos se acercan."]
  },
  final: {
    titulo: "Cero kilómetros",
    texto: ["Hoy la calle está completa, porque están todos.", "Los quiero mucho."]
  },

  // De 1 a 6, en el orden en que quedan en la calle. paisaje: montana, ciudad, nieve, playa, campo.
  // monumento (opcional): iglesia_cerro, torre_reloj, torre_hierro, rascacielos, estadio, faro, puente, molino, o uno nuevo.
  lugares: [
    { id: "cartagena", nombre: "Cartagena", zona: "America/Bogota", paisaje: "playa" },
    { id: "medellin", nombre: "Medellín", zona: "America/Bogota", paisaje: "montana", monumento: "rascacielos" },
    { id: "madrid", nombre: "Madrid", zona: "Europe/Madrid", paisaje: "ciudad" }
  ],

  // estilo: clasica, balcon, terraza, edificio, playa, adosada. Máximo 6 personas por casa.
  casas: {
    abuelos: { lugar: "medellin", nombre: "Casa de los abuelos", estilo: "balcon", color: "#cf6a4a" },
    tios:    { lugar: "medellin", nombre: "Casa de los tíos", estilo: "clasica", color: "#3f8f86" },
    mar:     { lugar: "cartagena", nombre: "Casa del mar" },
    piso:    { lugar: "madrid", nombre: "Apartamento de Valentina", color: "#b4532f" }
  },

  // alias: otras formas en que esa persona escribiría su nombre. reto: ver referencias/retos.md.
  // sinRegalo: aparece, puede jugar y ve los regalos ya abiertos, pero no tiene caja. bebe: true dibuja una cuna.
  personas: {
    elvira:    { casa: "abuelos", nombre: "Elvira", alias: "abuela", frase: "¿Ya comieron?", reto: "bufanda", pelo: "#d9d5d8", melena: 1, piel: "#d9a07a", lentes: "#4a2f28", ropa: "#7a4fc0", vestido: 1, zapatos: "#5a4038" },
    hernan:    { casa: "abuelos", nombre: "Hernán", alias: "abuelo", frase: "¡Quién juega tejo!", reto: "tejo", pelo: "#cfcfd4", peinado: "canas", piel: "#cf9670", ropa: "#d9b38c", cuello: "#c49a70", pantalon: "#5d6170", zapatos: "#5a4038" },
    marta:     { casa: "tios", nombre: "Marta", alias: "tia marta", frase: "¡Sigan, sigan!", reto: "bordado", pelo: "#2a1a17", crespo: 1, puntas: "#6b4028", piel: "#9a6442", ropa: "#e8604f", falda: "#f2c14a", aretes: 1 },
    andres:    { casa: "tios", nombre: "Andrés", alias: "tio andres", frase: "¡Yo la tumbo!", reto: "feria", pelo: "#241a18", barba: 1, piel: "#8a5638", ropa: "#2f6db5", cuadros: "#8fb9e0", pantalon: "#3a3a48", alto: 1.12 },
    luna:      { casa: "tios", nombre: "Luna", alias: "lunita", frase: "¡Otra vez!", reto: "globos", pelo: "#241a18", peinado: "nino", piel: "#9a6442", ropa: "#ff8fd0", pantalon: "#5b8fc9", s: .62, sinRegalo: true, premio: "Reventaste todos los globos. ¡Tienes ocho amigos nuevos!" },
    natalia:    { casa: "mar", nombre: "Natalia", alias: "nata", frase: "¡Aquí hace calorcito!", reto: "escondidas", pelo: "#4a2a1c", ondas: 1, puntas: "#a06f45", piel: "#c98a62", ropa: "#17a398", vestido: 1, corta: 1 },
    tomas:     { casa: "mar", nombre: "Tomás", alias: "tomy", frase: "¿Jugamos?", reto: "vuelo", pelo: "#3a231b", piel: "#c98a62", ropa: "#ffb02e", corta: 1, pantalon: "#2f5490", short: 1, s: .8 },
    valentina: { casa: "piso", nombre: "Valentina", alias: "vale", frase: "¡Los extraño!", reto: "lluvia", pelo: "#1d161a", largo: 1, piel: "#e0a882", ropa: "#f6efe4", abrigo: "#c4955f", pantalon: "#3a4a68", sinRegalo: true }
  },

  // tipo: manchado, negro (perros), gato, gato negro
  mascotas: {
    canela: { casa: "tios", nombre: "Canela", tipo: "manchado", frase: "¡Guau!" }
  },

  fotoRompecabezas: "",             // un jpg de public/fotos para el reto "rompecabezas"; vacío = el grupo dibujado
  coloresBufanda: ["#ffcb2e", "#2f62d9", "#dd2b3b"]
};
if (typeof module !== "undefined") module.exports = JUEGO;
