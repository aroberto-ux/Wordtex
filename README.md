# Banco de problemas

Aplicación web para crear **espacios por asignatura**, dividirlos en **temas** y reunir **problemas con sus respuestas** para estudiar. La jerarquía es Asignatura → Tema → Problemas, con búsqueda, filtro por dificultad, fórmulas matemáticas y diagramas TikZ.

Las asignaturas y los problemas se guardan en la **nube (Firebase/Firestore)** y se comparten entre todos los que abren la página. Si Firebase no está disponible, la app sigue funcionando en modo local (solo en tu navegador).

> El editor LaTeX/Typst anterior de este repositorio se archivó en la carpeta [`old/`](old/). El historial de Git conserva todo.

## Cómo funciona

- **Inicio:** tarjetas de asignaturas. Puedes **crear**, **editar**, **borrar** o **abrir** una asignatura, **buscar en todo el banco**, **exportar todo** (respaldo) e **importar un respaldo**.
- **Dentro de una asignatura:** tarjetas de **temas** (crear, renombrar, borrar), buscador de **toda la asignatura** y **Modo estudio**.
- **Dentro de un tema:** sus problemas. Busca por texto (sin distinguir tildes ni mayúsculas), filtra por dificultad o por ★ favoritos, y pulsa **Mostrar respuesta**. Cada problema se puede **editar**, **mover** a otro tema, **eliminar** y marcar como **favorito**.
- **Nuevo problema / Editar:** formulario con **vista previa en vivo** de las fórmulas y de los diagramas TikZ. Si cierras con cambios sin guardar, te pregunta.
- **Agregar problemas en lote:** arrastra o selecciona archivos `.json` dentro de un tema (el campo `tema` se sustituye por el tema abierto).
- **Exportar JSON:** descarga los problemas del tema abierto.

### Seguridad: quién puede editar

Cualquiera puede **leer** el banco. Solo pueden **editar** las cuentas de Google autorizadas (`autenticacion: 'google'` en [`firebase-config.js`](firebase-config.js)). Las reglas de [`firestore.rules`](firestore.rules) lo imponen en el servidor; la página solo oculta los botones de edición a quien no tiene permiso.

Puesta en marcha (una sola vez):

1. **Authentication → Método de acceso:** habilita **Google** (deja **Anónimo** habilitado: lo usan los visitantes para leer). En **Authentication → Configuración → Dominios autorizados**, añade el dominio donde publicas (p. ej. `usuario.github.io`).
2. **Firestore → Datos:** crea la colección `config` con un documento de ID `acceso` y un campo `editores` de tipo *array* con tus correos **en minúsculas**, p. ej. `["tucorreo@gmail.com"]`. Para dar o quitar permisos basta con editar esa lista; no hay que republicar nada.
3. **Firestore → Reglas:** publica el contenido de [`firestore.rules`](firestore.rules) (conserva el bloque de `documentos` si usas el editor LaTeX).
4. Abre la página, pulsa **Iniciar sesión con Google**: deberías ver tu correo con la etiqueta «editor».

Hasta completar los pasos 2 y 3 la página queda en **solo lectura** (no se pierde nada). Para volver al banco abierto, pon `autenticacion: 'anonima'` y usa la variante abierta comentada en las reglas.

### Borrar es recuperable

Eliminar una asignatura, un tema o un problema **no los destruye**: se mueven a la **Papelera** (botón *Papelera* en el inicio y dentro de cada asignatura) y aparece un aviso con **Deshacer**. Solo *Eliminar para siempre*, desde la papelera y con confirmación, borra de verdad.

### Respaldo

**Exportar todo** (inicio) descarga `banco-respaldo-AAAA-MM-DD.json` con todas las asignaturas, temas y problemas activos. **Importar respaldo** lo restaura creando asignaturas nuevas (no sobrescribe nada). Conviene guardar un respaldo de vez en cuando.

### Modo estudio

Desde una asignatura (todos los temas) o desde un tema: problemas en **orden aleatorio**, de uno en uno y con la respuesta oculta. Tras ver la respuesta, marca **Lo sabía** (sale del mazo) o **Repasar de nuevo** (vuelve al final). Es un **modo concentración**: desaparecen la barra superior, el pie y los títulos; solo quedan *Salir*, el progreso, un menú plegado de *Opciones* (filtros y atajos) y el problema. Si el problema tiene figura, el enunciado va a la izquierda y el diagrama a la derecha; los botones de respuesta se quedan fijos abajo mientras lees. Filtros por dificultad y por favoritos. Atajos: `Espacio` muestra la respuesta, `←` repasar, `→` lo sabía, `F` favorito, `Esc` salir.

> Los **favoritos** se guardan en este navegador (no se comparten ni se sincronizan entre dispositivos).

### Accesibilidad

Diálogos modales con foco gestionado, avisos y contadores en regiones `aria-live`, foco visible en todos los controles y el título de cada vista recibe el foco al navegar. El botón de tema anuncia su acción (`aria-label` dinámico y `aria-pressed`). En modo oscuro los diagramas TikZ **no se invierten**: los de tonos neutros adoptan los colores del tema y los que usan colores reales se muestran sobre un panel claro, tal como se dibujaron.

### Diseño visual

La interfaz sigue el lenguaje visual del portafolio: fondo negro, superficies `#0f0f0f`, esquinas rectas, **Inter** para el texto e **IBM Plex Mono** para las etiquetas `[ entre corchetes ]`, un único acento morado (el rojo queda solo para borrar y errores) y líneas finas de retícula. El inicio abre con un *hero* a pantalla completa (el título sube línea a línea) y un **carrusel infinito** con tus asignaturas; al final, una **línea de tiempo en escalera** explica el flujo Asignatura → Tema → Problemas → Estudio. La barra superior es fija y se difumina al hacer scroll, y el botón de dos líneas abre un **menú a pantalla completa** con enlaces escalonados. Las tarjetas entran escalonadas, «Mostrar respuesta» toma el estilo del botón `[ View ]` del portafolio y el pie repite la tarjeta de contacto con la barra de cristal y la selección azul tipo Apple. El tema por defecto es oscuro; el botón de tema ofrece una variante clara equivalente. Todo el movimiento se desactiva con *prefers-reduced-motion*. [`assets/styles.css`](assets/styles.css) conserva la estructura y los estados funcionales, [`assets/portfolio-theme.css`](assets/portfolio-theme.css) aplica el tema y [`js/animaciones.js`](js/animaciones.js) añade el movimiento sin tocar la lógica de la app (los enlaces del menú y del pie disparan los botones reales). La salida de impresión/PDF sigue siendo blanca y sobria.

### Instalable y uso sin conexión (PWA)

La página es una **PWA**: se puede **instalar** (en móvil, «Añadir a la pantalla de inicio»; en escritorio, el icono de instalar de la barra de direcciones) y abre **sin conexión**. Un *service worker* ([`sw.js`](sw.js)) guarda en caché el «esqueleto» de la app (HTML, CSS, JS e iconos) con estrategia *network-first* para el HTML y *stale-while-revalidate* para los estáticos. Los datos de Firebase y el CDN de MathJax **no** se cachean, para no interferir con la nube ni con las fórmulas en vivo. Al publicar cambios, sube la constante `VERSION` dentro de `sw.js` para renovar la caché. El manifiesto está en [`manifest.webmanifest`](manifest.webmanifest) y los iconos en `assets/` (`favicon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`).

Si MathJax no carga (sin conexión o el CDN no responde), aparece un **aviso visible** y el texto LaTeX se muestra tal cual, en lugar de fallar en silencio.

### Compartir enlaces (SEO / redes)

El `<head>` incluye `meta description`, etiquetas **Open Graph** y **Twitter Card**, `theme-color` (claro/oscuro) y una imagen para compartir (`assets/og-image.png`, 1200×630). Las URL de `og:url` y de la imagen apuntan a la publicación en GitHub Pages; **si cambias de dominio, actualízalas** en `index.html`.

### Generar problemas con IA (desde la página)

Dentro de un tema, **«Generar con IA»** abre un diálogo que **copia el prompt** ya relleno con la asignatura y el tema abiertos. Lo pegas en tu IA, y luego **pegas de vuelta el JSON** en el mismo diálogo: la página lo **valida** (tolera las vallas ```` ```json ````, indica el número de línea de un error y los campos que faltan) y **añade los problemas al tema** sin descargar ni subir archivos. El prompt vive en [`js/prompt-ia.js`](js/prompt-ia.js); [`PROMPT_IA.md`](PROMPT_IA.md) es la copia de referencia.

### Etiquetas

Cada problema admite **etiquetas** (palabras clave, separadas por comas en el formulario). Se muestran como chips en la lista; al pulsar una, **filtras** el tema por esa etiqueta. La búsqueda también las tiene en cuenta. Son un campo opcional del JSON (`"etiquetas": ["...", "..."]`) y se incluyen en los respaldos.

### Estadísticas de estudio

El botón **«Estadísticas»** (inicio) muestra tu **racha** de días, sesiones completadas, problemas repasados, **acierto a la primera** y un gráfico de actividad de los últimos 14 días. Se guardan **solo en este navegador** (como los favoritos), no se sincronizan con la nube, y puedes borrarlas.

### Imprimir / PDF

El botón **«Imprimir / PDF»** (dentro de un tema) prepara una hoja limpia con los problemas que ves (respeta el filtro activo) y abre el cuadro de impresión del navegador; elige **«Guardar como PDF»** como destino. Puedes **incluir o no las respuestas y los diagramas**. Conserva las fórmulas y los diagramas tal como se ven.

## Formato del JSON de problemas

Puedes subir una **lista** de problemas, un **único** problema, o un objeto `{ "problemas": [ ... ] }`. Campos de cada problema:

| Campo                | Requerido | Descripción |
|----------------------|-----------|-------------|
| `tema`               | No        | Tema (p. ej. `Torsión`). Por defecto `General`. |
| `dificultad`         | No        | `baja`, `media` o `alta`. |
| `enunciado`          | **Sí**    | Texto del problema. Admite LaTeX con `\( ... \)`. |
| `diagrama`           | No        | Código TikZ de un diagrama para el enunciado. |
| `respuesta`          | No        | Solución. Admite LaTeX. |
| `diagrama_respuesta` | No        | Código TikZ de un diagrama para la respuesta. |
| `etiquetas`          | No        | Lista de palabras clave, p. ej. `["voladizo", "carga puntual"]`. |
| `fuente`             | No        | Libro o referencia. |

- **Fórmulas:** LaTeX entre `\( ... \)` (en línea) o `\[ ... \]` (centradas), renderizadas con [MathJax](https://www.mathjax.org/). En JSON la barra invertida va **doble**: `\\( \\sigma = P/A \\)`.
- **Diagramas:** el valor de `diagrama` / `diagrama_respuesta` es código TikZ que el intérprete incluido en el repositorio convierte directamente a SVG. No requiere un motor externo ni una descarga WebAssembly. Escribe solo el interior del `tikzpicture`; también se aceptan bloques completos. Soporta las instrucciones habituales de dibujo y muestra avisos cuando aproxima una función avanzada.

Para generar los JSON con una IA, usa el prompt de [`PROMPT_IA.md`](PROMPT_IA.md).

## Estructura del proyecto

```
.
├── index.html             # Página (home de asignaturas + vista de problemas)
├── manifest.webmanifest   # Manifiesto PWA (nombre, iconos, instalación)
├── sw.js                  # Service worker (caché del app shell, uso offline)
├── assets/
│   ├── styles.css         # Estructura, estados y estilos base
│   ├── portfolio-theme.css # Tema visual del portafolio (oscuro por defecto y claro)
│   ├── favicon.svg        # Favicon
│   ├── og-image.png       # Imagen para compartir (1200×630)
│   └── icon-*.png         # Iconos de la PWA (192, 512 y maskable)
├── js/
│   ├── app.js             # Vistas, formulario, estudio, papelera, búsqueda
│   ├── animaciones.js     # Navbar, menú, hero, carrusel y animaciones de entrada
│   ├── store.js           # Capa de datos (Firestore + Auth, o localStorage)
│   ├── ui.js              # Avisos, confirmaciones, favoritos y búsqueda sin tildes
│   ├── prompt-ia.js       # Prompt para la IA y validación del JSON pegado
│   ├── estadisticas.js    # Estadísticas de estudio (en este navegador)
│   └── render.js          # Diagramas TikZ locales (con adaptación al tema) y fórmulas
├── firebase-config.js     # Configuración de Firebase (clave pública)
├── firestore.rules        # Reglas de seguridad (incluye la colección `asignaturas`)
├── vendor/                # KaTeX empaquetado (del proyecto anterior)
└── old/                   # Editor LaTeX/Typst archivado
```

## Configuración de Firestore

Las reglas de [`firestore.rules`](firestore.rules) incluyen un bloque `match /asignaturas/{aid}` para esta app, independiente del editor anterior. Si cambias las reglas en la consola de Firebase, publica ese bloque. Datos en Firestore:

```
config/acceso                      { editores: ['correo@dominio', ...] }     (solo a mano, en la consola)
asignaturas/{aid}                  { nombre, descripcion, temas[], creadoPor, creado, actualizado,
                                     borrado?, borradoEn? }
asignaturas/{aid}/problemas/{pid}  { tema, dificultad, enunciado, respuesta,
                                     diagrama, diagrama_respuesta, fuente, orden, creado,
                                     actualizado?, borrado?, borradoEn? }
```

## Desarrollo local

Los módulos ES y el `fetch` requieren un servidor (no abras con `file://`):

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Publicar en GitHub Pages

**Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`. El archivo `.nojekyll` evita que Jekyll interfiera.
