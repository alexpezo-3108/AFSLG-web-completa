# 02 · Organización del código

Sitio hecho con HTML, CSS y JavaScript, sin framework. Cada cosa vive en su carpeta y cada archivo hace una sola cosa.

## 1. Mapa de carpetas
```
afslg-web/
├── 00-LEEME.md                    Por dónde empezar
├── docs/                          Lo que hay que leer antes de programar
│   ├── 01-CONTEXTO.md
│   ├── 02-ORGANIZACION.md
│   ├── 03-MOTION.md
│   ├── 04-ESTILOS.md
│   └── 05-ANTES-DE-PUBLICAR.md    Lo que falta conectar y confirmar
│
├── contenido/                     Textos originales del cliente. No se publican
│   ├── AFSLG-proyectos-y-noticias.md
│   ├── AFSLG-noticias-titulos-y-bajadas.md
│   └── convocatorias/
│
├── src/                           Aquí se trabaja
│   ├── html/
│   │   ├── index.html
│   │   ├── nosotros.html
│   │   ├── noticias.html
│   │   ├── proyectos.html
│   │   ├── convocatorias.html
│   │   ├── documentos.html
│   │   ├── contacto.html
│   │   ├── buzon.html
│   │   ├── privacidad.html
│   │   ├── terminos.html
│   │   ├── 404.html
│   │   ├── plantillas/            Una por tipo de detalle
│   │   │   ├── noticia.html
│   │   │   ├── comunicado.html
│   │   │   ├── proyecto.html
│   │   │   └── convocatoria.html
│   │   └── parciales/             Piezas que se repiten en varias páginas
│   │       ├── head.html
│   │       ├── preloader.html     Solo en Inicio
│   │       ├── firma.html         Cierre de Privacidad y Términos
│   │       ├── cabecera.html
│   │       ├── menu-movil.html
│   │       ├── buscador.html
│   │       ├── cta-mesa-de-partes.html
│   │       ├── tarjeta-destacada.html  Noticia del slider
│   │       ├── tarjeta-noticia.html    Noticia de una lista
│   │       ├── otras-noticias.html
│   │       ├── tarjeta-novedad.html    La primera noticia de "Lo último", en Inicio
│   │       ├── tarjeta-novedad-compacta.html  Las otras dos
│   │       ├── visor-galeria.html      Fotos en grande, en noticias y proyectos
│   │       ├── footer.html
│   │       └── aviso-cookies.html
│   │
│   ├── css/
│   │   ├── main.css               Solo importa los demás, en orden
│   │   ├── base/
│   │   │   ├── fuentes.css
│   │   │   ├── variables.css      Colores, tipografía, medidas y tiempos
│   │   │   ├── reset.css
│   │   │   └── general.css        Contenedor, títulos y enlaces
│   │   ├── componentes/
│   │   │   ├── botones.css
│   │   │   ├── campos.css
│   │   │   ├── cabecera.css
│   │   │   ├── menu-movil.css
│   │   │   ├── buscador.css
│   │   │   ├── tarjeta-noticia.css  También la usan los proyectos
│   │   │   ├── destacadas.css     Slider de noticias destacadas
│   │   │   ├── migas.css          Ruta de la página, solo en convocatoria y proyecto
│   │   │   ├── foto-vacia.css     Lugar de una foto que falta
│   │   │   ├── tarjeta-convocatoria.css
│   │   │   ├── flyer.css          Flyer de respaldo, para convocatorias sin flyer propio
│   │   │   ├── fila-documento.css
│   │   │   ├── categoria.css      Categorías de Documentos y su selector en móvil
│   │   │   ├── filtros.css
│   │   │   ├── paginacion.css
│   │   │   ├── galeria.css
│   │   │   ├── visor-galeria.css  Fotos de un proyecto en grande
│   │   │   ├── video.css
│   │   │   ├── ficha-tecnica.css
│   │   │   ├── testimonio.css
│   │   │   ├── compartir.css
│   │   │   ├── visor-pdf.css      Visor de un PDF: comunicado y documentos
│   │   │   ├── sin-resultados.css
│   │   │   ├── visor-flyer.css
│   │   │   ├── aviso-cookies.css
│   │   │   ├── cta-mesa-de-partes.css
│   │   │   ├── orquidea.css       A color en Inicio y Nosotros. La blanca queda disponible
│   │   │   └── footer.css
│   │   ├── paginas/
│   │   │   ├── inicio.css
│   │   │   ├── nosotros.css
│   │   │   ├── listados.css       Noticias, proyectos, convocatorias y documentos
│   │   │   ├── detalles.css       Las cuatro plantillas
│   │   │   ├── documentos.css
│   │   │   ├── proyecto.css       Solo la plantilla de proyecto
│   │   │   ├── formularios.css    Contacto y buzón
│   │   │   ├── legales.css
│   │   │   └── 404.css
│   │   └── motion/                Ver 03-MOTION.md
│   │       ├── preloader.css
│   │       ├── fotos.css
│   │       ├── textos.css
│   │       ├── secciones-fijas.css
│   │       └── nosotros.css
│   │
│   ├── js/
│   │   ├── main.js                Solo inicia los módulos
│   │   ├── modulos/
│   │   │   ├── linea-navbar.js
│   │   │   ├── slider-destacadas.js  Noticias destacadas
│   │   │   ├── navbar.js
│   │   │   ├── menu-movil.js
│   │   │   ├── orquidea.js        Grosor de las orquídeas de Inicio y Nosotros
│   │   │   ├── panel.js           Abrir y cerrar paneles: menú móvil y buscador
│   │   │   ├── buscador.js
│   │   │   ├── filtros.js
│   │   │   ├── documentos.js      Categorías, año y búsqueda de Documentos
│   │   │   ├── despliegue.js      Abrir y cerrar un desplegable: menú móvil y actas
│   │   │   ├── selector-categoria.js  Selector de categorías de Documentos en móvil
│   │   │   ├── simplificar.js     Texto sin tildes ni signos, para buscar
│   │   │   ├── paginacion.js
│   │   │   ├── formularios.js     Validación, "Enviando…", errores y confirmación
│   │   │   ├── visor-flyer.js
│   │   │   ├── galeria.js         Fotos de un proyecto en grande
│   │   │   ├── video.js           Carga YouTube recién al tocar
│   │   │   ├── compartir.js
│   │   │   ├── visor-documento.js "Ver" en una lista de documentos: abre el PDF encima de la página
│   │   │   ├── visor-pdf.js       Zoom, giro, impresión y pantalla completa en celular
│   │   │   └── cookies.js
│   │   ├── datos/
│   │   │   └── indice-busqueda.js Lo que encuentra el buscador
│   │   ├── motion/                Ver 03-MOTION.md
│   │   │   ├── lineas.js          Líneas onduladas del preloader y de la portada de Nosotros
│   │   │   ├── preloader.js
│   │   │   ├── scroll-suave.js
│   │   │   ├── confeti.js         Confeti del mensaje enviado
│   │   │   ├── fotos.js
│   │   │   ├── textos.js
│   │   │   ├── conteo.js
│   │   │   ├── mision.js
│   │   │   ├── rueda-enfoques.js
│   │   │   └── zona-influencia.js
│   │   └── librerias/             Código de terceros. No se edita
│   │       └── lenis.mjs
│   │
│   ├── datos/                     El contenido que se publica
│   │   ├── proyectos.json
│   │   ├── noticias.json
│   │   ├── convocatorias.json
│   │   ├── documentos.json
│   │   └── enlaces.json           Redes, portal de proveedores y destino de los formularios
│   │
│   └── assets/
│       ├── fuentes/
│       ├── iconos/                SVG exportados de Figma
│       ├── logos/
│       ├── imagenes/
│       │   ├── inicio/            Incluye las fotos livianas del preloader
│       │   ├── nosotros/
│       │   ├── noticias/
│       │   ├── proyectos/         01-alimentacion-escolar/ … 08-kits-escolares/
│       │   └── convocatorias/     Flyers
│       └── documentos/
│           ├── organigrama.pdf
│           ├── reglamentos-y-politicas/
│           ├── marco-normativo/
│           └── convocatorias/     Una carpeta por proceso
│
├── dist/                          La web lista para publicar. Se genera sola
├── construir.mjs                  Arma dist/ a partir de src/
├── package.json
├── CLAUDE.md
└── .gitignore
```

## 2. Qué va en cada lugar
| Si necesitas… | Va en |
|---|---|
| Cambiar el footer o el menú | `src/html/parciales/`, una sola vez para todo el sitio |
| Cambiar un color o un tamaño general | `src/css/base/variables.css` |
| Cambiar cómo se mueve algo | `src/css/motion/` y `src/js/motion/` |
| Cambiar cómo se ve una tarjeta | su archivo en `src/css/componentes/` |
| Ajustar una sección que existe en una sola página | su archivo en `src/css/paginas/` |
| Agregar una interacción | un archivo nuevo en `src/js/modulos/`, iniciado desde `main.js` |
| Agregar un proyecto, noticia o convocatoria | su JSON en `src/datos/` y sus archivos en `src/assets/` |

## 3. Cómo se arma
`construir.mjs` hace cuatro cosas, sin instalar nada:
1. Une cada página con sus parciales.
2. Crea una página por cada proyecto, noticia y convocatoria, con su plantilla y sus datos.
3. Une todo el CSS en un solo archivo.
4. Copia JavaScript y assets a `dist/`, y agrega las noticias al buscador y al sitemap.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Abre la web en http://localhost:5173 y la rehace al guardar |
| `npm run build` | Genera `dist/` para publicar |

**Por qué así:** la cabecera y el footer se escriben una sola vez, y cada detalle es una página HTML real. Google la lee completa y carga rápido con mala conexión.

**Direcciones**
```
/                           /proyectos/riego-la-iraca
/nosotros                   /noticias/riego-la-iraca
/proyectos                  /convocatorias/<proceso>
```

## 4. Nombres
- En español, minúsculas, sin tildes ni ñ, y con guiones: `tarjeta-noticia.css`.
- La clase principal se llama igual que su archivo: `.tarjeta-noticia`.
- Las partes llevan dos guiones bajos: `.tarjeta-noticia__titulo`.
- Las variantes llevan dos guiones: `.boton--secundario`.
- Los estados empiezan con `es-` o `esta-`: `.es-activo`, `.esta-abierto`.
- Imágenes: `00-portada`, `01`, `02`… dentro de la carpeta de su proyecto.

## 5. Reglas
**HTML**
- Etiquetas con significado: `header`, `nav`, `main`, `section`, `article`, `footer`.
- Un solo `h1` por página, y títulos en orden.
- Sin `style=""`, `<style>` ni `onclick=""`. Única excepción: el script corto de `head.html` que indica que hay JavaScript.
- Toda imagen lleva `alt`, `width` y `height`.

**CSS**
- Primero móvil. Laptop se agrega con `@media (min-width: 1024px)`.
- Colores, tamaños y tiempos salen de `variables.css`. Nada suelto.
- Un componente no cambia los estilos de otro.
- Sin `!important` y sin estilos por `id`.
- Los estilos solo se aplican con clases. Los `data-` son para JavaScript.

**JavaScript**
- Un archivo por función, con un `iniciar…()` que `main.js` llama.
- Si el elemento no está en la página, el módulo termina sin error.
- La información y los enlaces funcionan sin JavaScript.

**General**
- Las rutas empiezan desde la raíz: `/css/main.css`, `/assets/…`.
- `dist/` no se edita a mano ni se sube al repo.
- No se instala una librería sin avisar antes.
- Un cambio, un commit, con un mensaje que diga qué cambió.

## Noticias

- Todas salen de `src/datos/noticias.json`, en el orden en que se muestran. Los textos se copian tal cual de `contenido/`.
- Para agregar una: suma su bloque al inicio del JSON y sus fotos en `assets/imagenes/proyectos/<carpeta>/`. Cada foto va en dos tamaños: `01.webp` (1600 px, la portada 1920) y `01-900.webp`. La página, las listas, el Inicio, el buscador y el sitemap se actualizan solos.
- El cuerpo (`cuerpo`) es una lista de partes: `parrafo`, `subtitulo`, `lista` y `cifras`. Lo que no está, no se muestra.
- En las páginas, la marca `<!-- noticias: parciales/tarjeta-noticia.html 4- -->` pone una tarjeta por noticia: `1-3` son las tres primeras, `4-` de la cuarta en adelante y `otras 3` las que no son la actual.
- "Ver el proyecto" aparece solo cuando el `proyecto` de la noticia existe en `proyectos.json`.
- Los filtros y las páginas (6 por página) se calculan con las tarjetas que haya. Con una sola página, la paginación no se ve.
- El filtro "Comunicados" está escondido con `hidden` en `noticias.html`, en la barra y en el panel móvil. Quítalo cuando haya comunicados.
- Al elegir una categoría, el slider de destacadas se va y la grilla muestra todas las de esa categoría. Por eso cada destacada va también en la grilla, escondida con `data-destacada`.
- `plantillas/comunicado.html` se ve en `/noticias/plantilla-comunicado` solo con `npm run dev`. No va en la web publicada.

## Convocatorias

- Salen de `src/datos/convocatorias.json`, de la más reciente a la más antigua, con los textos de `contenido/AFSLG-convocatorias.md` tal cual. La página, el listado, "Otras convocatorias", el buscador y el sitemap se actualizan solos.
- **Agregar una:** suma su bloque al JSON y sus PDF en `assets/documentos/convocatorias/<carpeta>/`. El peso se lee del archivo.
- **Botón "Ver":** necesita las páginas del PDF como imágenes, en una carpeta con su nombre: `python3 herramientas/paginas-pdf.py 01-bases.pdf 01-bases`. Sin esa carpeta, el PDF se abre en otra pestaña. Las actuales van a 1400 px y calidad 65, porque son 708 páginas.
- **Estado:** Abierta, En evaluación o Finalizada. El filtro de un estado aparece solo cuando hay alguna. "Cierre más próximo" aparece cuando hay abiertas y lee `"cierre": "2026-12-31"`.
- **Flyer:** `flyerPropio` con su archivo y medidas, o `flyerRespaldo` con el tipo de proceso, el código y el color (vacío, lima o amarillo). "Ampliar flyer" sale solo con flyer propio.
- **`sinMostrar`:** montos, postores, adjudicado, plazo y ubicación. No llegan a la web publicada hasta que se apruebe su diseño.
- **No se publican** las actas de verificación ni las de sorteo: traen DNI de personas.

## Proyectos

- Salen de `src/datos/proyectos.json`, en el orden de `contenido/AFSLG-fichas-proyectos.md`. El primero es "Último proyecto". Los textos se copian tal cual.
- Para agregar uno: suma su bloque al JSON y sus fotos en `assets/imagenes/proyectos/<carpeta>/`, en los mismos dos tamaños que las noticias. La página, el listado, "Otros proyectos", el buscador y el sitemap se actualizan solos.
- `<!-- proyectos: parciales/tarjeta-proyecto.html 2- -->` funciona igual que la marca de noticias.
- Lo que un proyecto no tiene, no aparece: un dato de `cifras` o `ficha`, la galería, y también `video` (`codigo`, `titulo`, `foto`), `testimonio` (`frase`, `nombre`, `detalle`, `foto`) y `convocatoria` (`slug`, `numero`). Hoy ninguno tiene estos tres.
- **Estado:** "En ejecución" sale en amarillo con un reloj. Cualquier otro sale en lima con check.
- El último proyecto va dos veces: en grande arriba y en la grilla, escondido con `data-destacada`. Al filtrar, el grande se va y aparece en la grilla.
- El filtro "Agua" está escondido con `hidden` en `proyectos.html`, en la barra y en el panel móvil. Quítalo cuando haya un proyecto.
- Se ven nueve proyectos por página (`data-por-pagina`). La paginación aparece sola al pasar de nueve.
- El video necesita el código de YouTube. YouTube se carga recién cuando la persona lo toca.
- La galería acepta más de seis fotos. En laptop se ven seis y en móvil cinco; la última dice cuántas faltan y ese número se calcula solo.

## Documentos

- Salen de `src/datos/documentos.json`, con los nombres y fechas de `contenido/AFSLG-documentos-web.md` tal cual, del más reciente al más antiguo. La página, sus cuentas, los años del filtro, el menú y el buscador se actualizan solos. El peso se lee del archivo.
- **Agregar uno:** suma su línea en su categoría y el PDF en `assets/documentos/<carpeta de la categoría>/`. Para el botón "Ver" necesita sus páginas en imagen, en una carpeta con su nombre: `python3 herramientas/paginas-pdf.py acta.pdf acta`. Sin ella, el PDF se abre en otra pestaña.
- **Categoría sin documentos:** no aparece en ningún lugar. Actas y Auditorías ya están en el JSON, vacías, y vuelven solas al sumar su primer archivo. Las actas se agrupan por año. Lo único que se cambia a mano es la bajada de la página y la tarjeta del Inicio, que no las nombran.
- `/documentos#marco-normativo` abre la página con esa categoría elegida, y `/documentos#dl-996` baja hasta ese documento.
- El organigrama está en `assets/documentos/organigrama.pdf`. Se descarga desde Nosotros y no se lista en Documentos.

## Formularios de Contacto y Buzón
- La confirmación no es otra página: reemplaza al formulario en el mismo lugar. Su texto está en el `<template data-enviado>` de cada página.
- **Antes de publicar:** hoy están en modo de prueba y no envían nada. Qué falta: `05-ANTES-DE-PUBLICAR.md`. `node construir.mjs` avisa mientras no estén conectados.
- **Lo que acepta cada campo** (`solo` y `maximo` al incluir `campo.html`): `letras` son letras, tildes, espacios, guion y apóstrofo; `celular`, 9 dígitos; `correo`, sin espacios ni signos raros; `lugar`, letras, números y puntuación básica. Lo demás se borra al escribir o pegar. Las reglas están en `formularios.js`.
- Si falla el envío, los datos se quedan en el formulario y aparece un aviso con el correo.

## Enlaces que pueden cambiar
- Las redes, el portal de proveedores y las direcciones de los formularios están en `src/datos/enlaces.json`. En el HTML se usan así: `{{enlaces.proveedores}}`.

## Privacidad, Términos y 404
- **Textos legales:** `privacidad.html` y `terminos.html` tienen los subtítulos de Figma y un párrafo guía en cada uno. Cuando la Asociación entregue el texto, se reemplaza cada párrafo y se pone la fecha en "Última actualización". Los estilos ya cubren párrafos y listas (`legal__lista`).
- **Entradas:** Privacidad está en la barra final del footer y en el buscador. Términos, por ahora, solo en el buscador: NERD pidió quitarlo del footer. Para que vuelva, se agrega su enlace en `footer.html`, junto al de Privacidad.
- **404:** `404.html` sale en `dist/404.html`. El hosting debe mostrarla cuando una dirección no existe. No lleva footer, como en Figma, y los buscadores no la guardan (`noindex`).

## Datos para Google y para compartir
- `construir.mjs` agrega solo a cada página el ícono de la pestaña, su dirección y la tarjeta que sale al compartir por WhatsApp o Facebook. Usa el `<title>` y la descripción de la página, así que no se escriben dos veces.
- La imagen al compartir es `src/assets/imagenes/compartir.jpg` (1200 × 630). Los íconos son `logos/icono-48.png` e `icono-180.png`.
- También crea `sitemap.xml` y `robots.txt`. Las plantillas y la 404 quedan fuera de Google.
- PENDIENTE: confirmar el dominio. Está en un solo lugar, `sitio`, al inicio de `construir.mjs` (por ahora `https://afslg.org`).
