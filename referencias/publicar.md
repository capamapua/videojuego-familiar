# Publicar

Un paso a la vez. En los pasos de cuentas, abre la página o el comando y espera: la persona crea la cuenta, pone la contraseña y acepta los permisos. Los menús de estas páginas cambian; si algo no aparece donde dice aquí, mira la documentación oficial.

## 1. GitHub: guardar una copia

1. Si no tiene cuenta, que la cree en github.com.
2. Revisa con `git --version` y `gh --version`. Si falta alguno, ayúdale a instalarlo desde git-scm.com y cli.github.com.
3. `gh auth login` y que siga las instrucciones en el navegador.
4. En la carpeta del juego: `git init`, revisa con `git status` que no haya archivos `.env` y haz el primer commit.
5. `gh repo create <nombre> --private --source=. --push`. Siempre privado: lleva nombres, fotos y regalos.

## 2. Vercel: conectar el juego

1. Que cree la cuenta en vercel.com con el plan gratis (Hobby); puede entrar con GitHub.
2. `npx vercel login`, y que confirme en el navegador.
3. `npx vercel link` en la carpeta del juego, para crear el proyecto. Acepta lo que propone; no hay que configurar ningún framework.

## 3. Neon: solo si cada quien juega a su hora

1. En la carpeta del juego: `npx vercel install neon`. También se puede desde vercel.com: Marketplace, categoría **Storage**, **Neon**, **Install**, y conectarla al proyecto.
   - Mira con la persona los planes que aparecen y escoge el gratis. Si alguno pide tarjeta, para y pregúntale.
   - Por este camino Vercel crea la cuenta de Neon y guarda la dirección de la base en el proyecto, sin que nadie la copie. Los términos los acepta la persona.
   - Revisa con `npx vercel env ls production` que exista `DATABASE_URL` o `POSTGRES_URL` (solo el nombre, nunca el valor). El comando también deja una copia en `.env.local`: no la muestres ni la subas a GitHub.
2. Si el juego ya estaba publicado, vuelve a publicarlo: la base solo la toma la siguiente publicación.
3. El juego crea su tabla solo, la primera vez.

Los avances de prueba y los de verdad se guardan aparte.

## 4. Crear el link y probarlo

1. `npm run revisa` y `git status`. Lee con la persona lo que va a quedar público y espera un sí claro.
2. `npx vercel --prod` publica y muestra el link.
3. Abre el link en una ventana privada. Si pide entrar a Vercel, es un link de prueba: usa el dominio de producción del proyecto, y si también lo pide, revisa **Settings > Deployment Protection**.
4. Que lo abra en su computador y en su celular, y juegue un reto completo en cada uno.
5. Con base de datos: entra desde dos aparatos con nombres distintos, abre un regalo en uno y espera unos 20 segundos en el otro. La calle se debe acercar.

Para subir cambios después: guarda en GitHub y repite `npx vercel --prod`.

## 5. Dejarlo listo para mandar

- Ver qué está abierto: `npx vercel env run -e production -- node herramientas/reinicia.js`
- Dejar todo sin abrir: lo mismo con `--si` al final. **Borra el avance de todos:** pide permiso antes, y nunca lo corras cuando la familia ya empezó a jugar.
- Sin base de datos, el avance queda en cada aparato: se borra limpiando los datos del sitio en el navegador.

## Si algo falla

| Qué pasa | Qué revisar |
|---|---|
| "No pude conectarme" | Los registros del proyecto en Vercel. Casi siempre es la base de datos |
| Cada quien ve su propia calle | Falta conectar Neon o volver a publicar |
| Pantalla sin 3D | Navegador viejo. Probar con Chrome o Safari actualizado |
| No suena | En iPhone, quitar el modo silencio y tocar la pantalla una vez |
| WhatsApp muestra el título anterior | WhatsApp guarda la vista previa un tiempo. Agrega `?v=2` al final del link |
