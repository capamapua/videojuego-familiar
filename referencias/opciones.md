# Opciones

## `public/juego.js`

**Lugares.** `id` (sin espacios ni tildes), `nombre`, `zona` (por ejemplo `America/Bogota`), `paisaje` y `monumento` opcional. El orden de la lista es el orden en la calle.
- `paisaje`: `montana`, `ciudad`, `nieve`, `playa`, `campo`. Con `nieve` cae nieve; `nieva: true` o `false` lo cambia en cualquier paisaje.
- `monumento`: `iglesia_cerro`, `torre_reloj` (marca la hora real), `torre_hierro`, `rascacielos` (`luces: ["#…", "#…", "#…"]`), `estadio`, `faro`, `puente`, `molino`.
- `transporte`: `bus`, `articulado`, `carro`.

**Casas.** `lugar`, `nombre`, y opcionales `estilo` (`clasica`, `balcon`, `terraza`, `edificio`, `playa`, `adosada`) y `color`. Máximo 6 personas por casa; si son más, haz dos casas.

**Personas.** Obligatorio: `casa`, `nombre`, `ropa` (color) y `reto`. Agrega `alias` con apodos y otras formas de escribir el nombre, y una `frase` corta.

| Qué | Cómo |
|---|---|
| Piel | `piel: "#c98a62"` |
| Pelo | `pelo` (color; sin él, calvo) y uno de: `largo`, `ondas`, `crespo`, `melena`, `recogido` (todos `: 1`). Sin ninguno, corto. `puntas` es el color de las puntas |
| Peinado corto | `peinado`: `canas`, `ralo`, `nino`. `mata: 1` da volumen; `lados` pinta las patillas |
| Cara | `barba: 1` o un color, `bigote`, `lentes` (color; `rect: 1` rectangulares), `sol: 1` (gafas de sol), `cejas`, `risa: 1` |
| Ropa de arriba | `ropa`, `corta: 1` (manga), `cuadros`, `botones: 1`, `bolsillos`, `polo: 1`, `cuello`, `interior`, `abrigo`, `bufanda` |
| Ropa de abajo | `pantalon`, `short: 1`, `falda` (color), `vestido: 1`, `zapatos` |
| Accesorios | `aretes: 1`, `collar: "oro"` o `"plata"`, `reloj: 1`, `gorra`, `gorro`, `diadema: 1` (gafas en la cabeza), `bolso`, `banda` |
| Tamaño | `s`: adulto 1, adolescente .85, niño .65 a .8. `alto` 1.1 más alto; `ancho` .9 más delgado |
| Bebé | `bebe: true` y `sinRegalo: true`: sale en una cuna |

`sinRegalo: true` es para quien organiza y para niños muy pequeños. Pon el mismo id en `SIN_REGALO`, en `lib/regalos.js`.

**Mascotas.** `casa`, `nombre`, `tipo` (`manchado`, `negro`, `gato`, `gato negro`), `color` y `frase`.

## `lib/regalos.js`

Un regalo por persona: `cosa`, `titulo`, `texto`. Opcionales: `vale` (un cupón hecho por ustedes), `fotos`, `alt` (qué se ve en la foto), `voz`, `quien` (quién habla) y `viste` (el muñeco estrena: `{ aretes: 1 }`, `{ chaqueta: "#cdb88f" }`).

- `corazon`: un mensaje. `color`.
- `tarjeta`: un bono. `tarjeta: { tipo, lugar, valor, color: [claro, oscuro], dibujo }`, con dibujo `paquete`, `ropa`, `camisa`, `zapato`, `deporte`, `aromas` o `ajiaco`.
- `chaqueta` (`color`), `aretes` (`variante: "olas"` o sin ella), `saltarin` (un parque de saltos).

Si no hay bonos, borra `CLAVE` y la línea que la usa.

Fotos: jpg, máximo 1200 px. Voces: mp3 o m4a, menos de un minuto.

## Ideas por ocasión

| Ocasión | `tema` y `cancion` | Título | Qué puede ser cada regalo |
|---|---|---|---|
| Navidad | `navidad`, `noche` | La misma calle | El regalo de cada quien |
| Cumpleaños | `fiesta`, `cumple` | Feliz cumple, … | Un mensaje o una foto de cada invitado para quien cumple |
| Aniversario | `fiesta`, `alegre` | … años juntos | Un recuerdo contado por cada persona |
| Grado | `fiesta`, `alegre` | ¡Lo lograste! | Un consejo de cada quien |
| Despedida | `fiesta`, `alegre` | Nos vemos pronto | Un vale para el reencuentro |

Si no hay una fecha exacta, `fecha: null`.
