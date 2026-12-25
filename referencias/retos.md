# Los retos

Cada persona lleva uno en `public/juego.js`: `reto: "nombre"`. Escógelo por lo que le gusta. Pasados unos segundos sale un botón para saltarlo, así nadie se queda sin regalo.

| Nombre | Qué se hace | Va bien con | Dificultad |
|---|---|---|---|
| `globos` | Reventar globos con animalitos | Niños pequeños. No se puede perder | Muy fácil |
| `parejas` | Encontrar cartas iguales | Cualquiera | Fácil |
| `bordado` | Unir puntadas hasta formar un corazón | Manualidades, paciencia | Fácil |
| `bufanda` | Repetir un patrón de colores tejiendo | Tejer, colores | Fácil |
| `rompecabezas` | Armar una foto de 20 fichas | Fotos, paciencia | Media |
| `vuelo` | Volar a otra de las ciudades y atrapar estrellas | Viajes, aviones | Media |
| `ovejas` | Arrear seis ovejas hasta el corral | Campo, animales | Media |
| `puntitas` | Caminar sin despertar a un bebé | Quien tiene un bebé en casa | Media |
| `lluvia` | Atrapar comida con un plato | Comida, reflejos | Media |
| `tejo` | Lanzar el disco y reventar tres mechas | Deportes, Colombia | Media |
| `feria` | Tumbar doce blancos con corchos | Puntería, ferias | Media |
| `escondidas` | Encontrar a las mascotas, cada vez más rápido | Perros, gatos | Difícil |

- `rompecabezas` usa una foto de verdad si pones `fotoRompecabezas: "archivo.jpg"` (en `public/fotos`). Mejor horizontal.
- `escondidas` y `ovejas` usan los nombres de `mascotas`, si hay.
- `bufanda` usa `coloresBufanda`: tres colores, por ejemplo los de una bandera o un equipo.
- Los títulos e instrucciones están al comienzo de cada reto en `public/retos.js`, si quieres personalizarlos.
