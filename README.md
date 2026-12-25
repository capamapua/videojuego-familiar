# Videojuego familiar

Una skill para que Claude te ayude a hacer un videojuego 3D de regalo para tu familia o tus amigos, aunque vivan en ciudades distintas. No tienes que escribir código.

![Una calle partida en tres ciudades](imagenes/navidad.jpg)

Cada ciudad es un pedazo de la misma calle. Cada persona entra con su nombre, encuentra su muñeco, pasa un reto corto y abre su regalo. Con cada regalo los pedazos se acercan, y al final la calle se une. La familia de las imágenes es inventada.

## Instalarla

Necesitas [Claude Code](https://claude.com/download), que viene en la app de escritorio de Claude y pide un plan de pago. En una conversación de Claude Code, pega esto:

```text
Instala en mi carpeta personal de skills la skill de este link: https://github.com/capamapua/videojuego-familiar
Antes de instalarla, revisa qué trae y explícamelo en palabras sencillas.
```

Si prefieres la terminal:

```bash
git clone https://github.com/capamapua/videojuego-familiar ~/.claude/skills/videojuego-familiar
```

## Usarla

Abre una conversación nueva en una carpeta vacía y escribe:

```text
/videojuego-familiar Quiero hacer un juego de Navidad para mi familia. Vivimos en Lima, Madrid y Toronto.
```

Claude te pregunta qué celebran, dónde vive cada quien y cómo se llaman, y te muestra una primera versión. Después siguen con los muñecos, los retos, los regalos y las cartas.

## También para otras ocasiones

![La versión de cumpleaños, con globos](imagenes/cumple.jpg)

Cumpleaños, aniversarios, grados o despedidas. Pídeselo a Claude con tus palabras.

## Qué trae

| Carpeta o archivo | Qué es |
|---|---|
| `SKILL.md` | Las instrucciones que sigue Claude: qué preguntar y en qué orden |
| `referencias/` | Los retos, las opciones de los muñecos y las ciudades, y cómo publicar el juego |
| `plantilla/` | El juego ya programado, con una familia de ejemplo |

Todo es texto que puedes leer antes de instalar. El juego carga la librería Three.js y las letras desde internet.

## Cuida los datos de tu familia

El juego que hagas es tuyo y va en otro repositorio, que debe ser privado. No pongas direcciones, apellidos, teléfonos ni códigos de bonos, y pregunta antes de usar la foto o la voz de alguien.

Hecho por [@sara.humana](https://www.instagram.com/sara.humana) con Claude.
