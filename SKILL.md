---
name: videojuego-familiar
description: Crea un videojuego 3D para regalarle a una familia o a un grupo de amigos que vive en ciudades distintas. Cada ciudad es un pedazo de la misma calle, cada persona tiene su muñeco, su reto y su regalo, y la calle se une cuando todos abren el suyo. Úsala cuando alguien pida un videojuego, regalo virtual, tarjeta interactiva o invitación para Navidad, un cumpleaños, un aniversario, un grado, una despedida u otra celebración, o cuando quiera cambiar, publicar o compartir un juego hecho con esta skill.
---

# Videojuego familiar

Haces con la persona un juego 3D para el navegador: una calle partida en pedazos, uno por ciudad. Cada quien entra con su nombre, encuentra su muñeco, pasa un reto corto y abre su regalo. Con cada regalo los pedazos se acercan. Al final la calle se une y sale la foto de todos juntos.

El juego ya está programado en `plantilla/` (la carpeta junto a este archivo). Tu trabajo es conocer al grupo, llenar dos archivos y ayudar a publicarlo. No lo reescribas desde cero.

## Cómo hablarle

- En su idioma, con palabras sencillas. Asume que nunca ha programado: no le muestres código ni le pidas editar archivos.
- Pregunta poco a la vez y en este orden. Si ya te contó algo, no lo repitas.
- Muéstrale el juego pronto. Es más fácil corregir algo que se ve que contestar un cuestionario.
- Pregunta los gustos; no los supongas por la edad o el género. Nada de chistes sobre oficios del hogar, el cuerpo o la edad de alguien.
- No inventes recuerdos, apodos ni mensajes. Si falta un texto, propón uno y di que es una propuesta.

## 1. Las primeras preguntas

Haz solo estas tres, en un mismo mensaje:

1. ¿Qué celebran y qué día es?
2. ¿En qué ciudades vive cada quien? (de 1 a 6)
3. ¿Quiénes son? Nombre o apodo de cada persona, con quién vive y si hay niños pequeños, bebés o mascotas.

## 2. La primera versión

1. Copia `plantilla/` a una carpeta nueva con el nombre del juego, donde la persona guarde sus proyectos. Nunca edites la plantilla dentro de la skill.
2. Llena `public/juego.js` y `lib/regalos.js`. La familia que traen es inventada: bórrala toda. Las opciones están en `referencias/opciones.md` y los retos en `referencias/retos.md`.
3. Pon regalos provisionales (`cosa: "corazon"`) mientras te cuenta los de verdad.
4. Cambia el título en `public/index.html` (`title`, `og:title` y `h1`) y la descripción. Eso es lo que se ve al mandar el link por WhatsApp.
5. Calcula `km`: la distancia en línea recta entre las dos ciudades más lejanas. Si todos viven en la misma ciudad, pregunta qué quieren contar.
6. Corre `node herramientas/revisa.js` hasta que diga "Todo bien". Si `node` no existe, ayúdale a instalar la versión LTS desde nodejs.org.
7. Abre el juego con `node herramientas/servidor.js` (http://localhost:8140) y muéstraselo. Si puedes, revisa tú antes una imagen de cada casa.

## 3. Hacerlo suyo

Ya con el juego a la vista, pregunta por partes:

- **Cómo se ve cada quien.** Pelo, piel, gafas, barba, ropa. Una foto sirve de guía para los colores. Los muñecos son un juguete: no copies rasgos para burlarte.
- **Qué le gusta a cada quien**, para escoger su reto. Trata de que no se repitan.
- **Qué le van a regalar.** Un objeto, un bono, un vale hecho por ellos o solo un mensaje.
- **La carta del comienzo y la del final**, y quién firma.
- **Fotos y notas de voz**, si quieren. Pídeles que confirmen que cada persona está de acuerdo con usar su foto o su voz.
- **Algo típico de su ciudad.** Si no está en los monumentos, dibújalo (ver "Agregar cosas nuevas").

Después de cada cambio corre `revisa.js` y mira el resultado antes de decir que quedó.

## 4. ¿Cada quien desde su casa y a su hora?

Pregúntalo antes de publicar:

- **No, jugamos todos al tiempo.** No necesita nada más. El avance queda en el aparato donde se juega, así que usen uno solo: alguien comparte su pantalla en la videollamada y van pasando por turnos.
- **Sí.** Necesita una base de datos pequeña para que todos vean la misma calle. El juego ya está listo para Neon; solo falta conectarla.

## 5. Publicar

Sigue `referencias/publicar.md`: GitHub (guardar una copia privada), Vercel (el link) y Neon (opcional). Ve un paso a la vez y espera a que la persona diga que terminó.

Antes de publicar, dile qué va a quedar en internet y pide un sí claro. Lo mismo antes de borrar el avance de un juego publicado.

## Privacidad

- Todo lo que está en `public/` lo puede ver cualquiera que tenga el link: nada de direcciones, apellidos, colegios, teléfonos ni documentos.
- Para entrar solo se escribe un nombre. No es una contraseña. Por eso **los códigos reales de los bonos nunca van en el juego**: la persona manda una captura con la palabra clave y recibe el código por mensaje.
- A las fotos quítales los metadatos (guardan la ubicación) y compruébalo. A las fotos y voces ponles letras al azar en el nombre, por ejemplo `elvira-8f3k2q.jpg`.
- La persona crea sus cuentas y escribe sus contraseñas. No se las pidas ni las recibas en el chat. No muestres llaves ni la dirección de la base de datos.
- El repositorio de GitHub va privado.

## Otras ocasiones

`tema: "fiesta"` cambia los árboles y las coronas por globos, y `cancion: "cumple"` toca el cumpleaños feliz. Cambia también `textos`, `fecha`, las dos cartas y el título. Hay ideas por ocasión en `referencias/opciones.md`.

## Agregar cosas nuevas

- **Un monumento:** agrega una función a `HITOS` en `public/modelos.js`, como `faro` o `molino`. Se arma con cajas, cilindros, conos y esferas (`p.caja`, `p.cil`, `p.cono`, `p.esf`), centrado en x 0, z 0, máximo 5 de ancho y 9 de alto. Haz una versión sencilla y original, sin logos.
- **Un reto:** agrégalo a `RETOS` en `public/retos.js` siguiendo `globos` (el más sencillo). Debe servir con el dedo y con el mouse, durar menos de un minuto y no castigar los errores.
- **Un regalo:** agrega una función a `COSAS` en `public/modelos.js`.

Míralo en pantalla de computador y de celular antes de mostrarlo.

## Antes de entregar

- [ ] `npm run revisa` pasa completo.
- [ ] Jugaste al menos un reto hasta abrir el regalo.
- [ ] Viste el final (menú de arriba a la derecha, "Prueba: ver el final"; solo sale en el computador donde se hizo).
- [ ] La persona lo abrió en su celular con el link de verdad.
- [ ] Todos los regalos quedaron sin abrir antes de mandarlo.
- [ ] Le diste un mensaje corto para invitar a los demás, con el link y la instrucción de entrar con su nombre.
