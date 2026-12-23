# 04 · Estilos

Colores, tipografía, medidas y estados, sacados del Figma final. Todo va en `src/css/base/variables.css` y de ahí se usa. Si algo no está aquí, se mira en Figma antes de inventarlo.

## 1. Colores
| Variable | Valor | Uso |
|---|---|---|
| `--verde-bosque` | #32502A | Color principal, botón secundario, preloader |
| `--verde-noche` | #17331F | Títulos, texto fuerte y footer |
| `--lima` | #AACC4A | Focus y detalles sobre verde |
| `--oliva` | #758434 | Segunda parte de los títulos sobre fondo claro |
| `--amarillo` | #ECC725 | Palabra destacada sobre fotos y verdes |
| `--crema` | #F6F3EA | Fondo de secciones |
| `--crema-suave` | #FDFCF8 | Fondo general |
| `--blanco` | #FFFFFF | Tarjetas |
| `--negro` | #1C1C1B | Texto oscuro neutro |
| `--gris-texto` | #4D4D4A | Párrafos |
| `--gris-secundario` | #707070 | Datos de apoyo |
| `--gris-suave` | #F7F7F7 | Fondos neutros |
| `--linea` | #E2E2E2 | Líneas divisorias |
| `--error-borde` | #DE867B | Borde de un campo con error |
| `--error-texto` | #BA5245 | Mensaje de error |

En Figma existe un rojo más fuerte, #C8302A. **No se usa en formularios.**

**Degradados**
```css
--degradado-boton: linear-gradient(90deg, #F4F61E 0%, #B8D63A 50%, #7FA83A 100%); /* botón corto */
--malla-base: #C8DE38;      /* botón principal: base y franjas */
--malla-luz: rgb(255 255 210 / .6);
--malla-amarillo: #F7F43A;
--malla-verde: #A3C640;
--degradado-navbar: linear-gradient(90deg, #17331F, #32502A);
--degradado-navbar-oscuro: linear-gradient(90deg, #132B1A, #213A20);
--velo-tarjeta: linear-gradient(180deg, rgb(15 33 20 / 0) 35%, rgb(15 33 20 / .88) 100%);
```

## 2. Tipografía
- **Poppins** para títulos: 500, 600, 700 y 800.
- **Montserrat** para todo lo demás: 500, 600 y 700.
- Los archivos van en `src/assets/fuentes/`, en `.woff2`. No se cargan desde Google.

**Títulos · Poppins**
| Uso | Peso | Laptop | Móvil | Interlineado (laptop / móvil) | Espaciado |
|---|---|---|---|---|---|
| Hero, primera línea | 600 | 44 | 22 | 90 % / 120 % | −2 % |
| Hero, "Querocoto" | 700 | 108 | 58 | 90 % / 95 % | −2 % |
| Título de página | 800 laptop, 700 móvil | 64 | 44 | 105 % / 95 % | −2 % |
| Título de sección | 800 | 48 | 30 | 120 % / 118 % | −2 % |
| Título de "¿Qué es?" y de mesa de partes | 800 | 46, baja con la ventana | 34 / 30 | 122 % / 120 % | −3 % / −2 % |
| Frase de Misión | 700 | 44 | 28 | 95 % / 120 % | −2 % |
| Frase | 600 | 32 | 22 | 125 % / 130 % | −2 % |
| Título de tarjeta grande | 600 | 24 | 20 | 122 % | −2 % |
| Título de noticia | 600 | 20 | 17 | 122 % / 125 % | −2 % / −3 % |
| Cifra | 800 laptop, 600 móvil | 64 | 34 | 110 % | −2 % |

**Textos · Montserrat**
| Uso | Peso | Laptop | Móvil | Interlineado | Espaciado |
|---|---|---|---|---|---|
| Párrafo grande | 500 | 18 | 16 | 160 % / 150 % | −3 % |
| Párrafo | 600 | 17 | 16 | 154 % / 150 % | −3 % |
| Enlace y texto de tarjeta | 500 | 16 | 16 | 140 % | −2 % |
| Navegación | 500 | 15 | 15 | automático | −1 % |
| Botón | 600 | 15 | 15 | automático | −1 % |
| Etiqueta de campo | 600 | 14 | 14 | automático | −2 % |
| Etiqueta de categoría | 600 | 13 | 13 | automático | −2 % |
| Fecha y detalle | 500 | 13 | 13 | 150 % | −1 % |

El espaciado en porcentaje de Figma se pasa a `em`: −2 % es `letter-spacing: -.02em`.

**Títulos en dos colores:** la primera parte en verde noche y la segunda en oliva. Sobre verde o foto: blanco y amarillo.

## 3. Medidas
| | Laptop | Móvil |
|---|---|---|
| Ancho de diseño | 1440 px | 375 px |
| Margen lateral | 48 px | 20 px |
| Margen lateral del CTA de mesa de partes | 32 px | 16 px |
| Espacio arriba de una sección | 96 a 104 px | 64 px |
| Espacio debajo de una sección | 112 a 120 px | 64 a 80 px |
| Espacio entre filas de un formulario | 28 px | según Figma |
| Alto mínimo para tocar | 44 px | 44 px |

**Radios:** 12 px en tarjetas y fotos, 8 px en botones y campos, 6 px en el recuadro interior del botón, 999 px en etiquetas y círculos.

**Bordes:** 0,75 px. Solo el focus usa 1 px.

**Más de 1440 px:** el contenido crece hasta 1536 px (`--ancho-maximo`) y queda centrado. Los fondos llegan a los bordes. NERD lo subió de 1344 px el 23 de diciembre de 2026. "¿Tienes una consulta?" mide 32 px más que el contenido. "¿Qué es?" e Instagram conservan su medida, porque sus animaciones dependen de ella. La noticia destacada llega a 1440 px y deja 100 px a cada lado en pantallas menores.

## 4. Botones
| | Principal laptop | Principal móvil | Secundario |
|---|---|---|---|
| Alto | 53 px | 48 px | 44 px |
| Relleno | 4 / 4 / 4 / 22 px | 4 / 4 / 4 / 16 px | 0 / 20 px |
| Fondo | Franjas en diagonal de lima, amarillo y verde, en tonos cercanos, que se funden y se mueven, con grano | Igual | Verde bosque al 10 % |
| Texto | Verde noche | Verde noche | Verde bosque |
| Ícono | Recuadro blanco de 45 px, flecha verde bosque | Recuadro de 36 px | Opcional |

**Estados del principal:** por defecto y "Enviando…", donde un spinner reemplaza la flecha y el botón no se puede volver a tocar.

**Estados del secundario**
| Estado | Cambio |
|---|---|
| Por defecto | Fondo al 10 % |
| Hover | Fondo al 16 % |
| Presionado | Fondo al 24 % |
| Focus | Borde lima de 1 px |
| Deshabilitado | Todo al 45 % |

**Excepción:** el botón "Filtros" en móvil es sólido.

### Suave y con borde
- **Suave** (`boton--suave`): verde bosque al 10 % de fondo, 41 px de alto. Para acciones menores, como "Limpiar búsqueda".
- **Con borde** (`boton--borde`): 1 px verde bosque. Para la segunda opción junto a un botón principal, como "Solo necesarias".

- Al pasar el mouse, los dos cambian un poco su fondo (`--verde-tenue-hover`, `--verde-tenue`). No llevan resplandor.

### Oscuro
`boton--oscuro`: "Ver convocatoria", en las tarjetas de convocatorias (Figma 2355:8940). Ancho de la tarjeta, 44 px de alto, radio 8 px, texto blanco de 14 px. Reutiliza las franjas y el grano del principal con los colores `--oscuro-…`. El botón redondo de descargar documentos usa el mismo fondo.

| Estado | Cambio |
|---|---|
| Por defecto | `--oscuro-reposo` con grano |
| Hover (toda la tarjeta) | El mesh y la flecha entran con un fade |
| Presionado | `--oscuro-presionado`, con flecha. En celular se ve al tocar |
| Focus | Borde lima de 2 px |

### Opciones de filtro
Van en Noticias, Convocatorias y Proyectos, en la barra de laptop y en el panel de móvil. Clase `opcion`. Documentos mantiene sus propios filtros.

| | Medida |
|---|---|
| Inactiva | Verde bosque al 10 % de fondo, texto verde bosque. Hover al 16 % |
| Elegida | Relleno verde bosque, texto blanco |
| Tamaño | 44 px de alto. Laptop: 15 px, 24 px a los lados, 12 px entre botones. Móvil: 16 px, 16 px a los lados, 8 px entre botones |

Sin números ni línea de abajo.

### Ruta de la página (breadcrumb)
Solo en los detalles de convocatoria y proyecto. Las páginas principales y la plantilla de noticia no lo llevan. Clase `migas`.

### Estado de una convocatoria
| Estado | Clase | Color |
|---|---|---|
| Abierta | `etiqueta--abierta` | Verde bosque, texto blanco y punto lima |
| En evaluación | `etiqueta--evaluacion` | Amarillo, texto verde noche |
| Finalizada | `etiqueta--finalizada` | Crema, texto gris |

### Flyer de respaldo
Para convocatorias sin flyer propio. Clase `flyer`. Dorado es el principal; `flyer--lima` y `flyer--amarillo` son para variar. El amarillo no va en las que están en evaluación, porque su etiqueta se pierde.

### Documentos de una convocatoria
Clase `fila-documento`. Ícono por tipo: PDF rojo, XLS verde, DOC azul. Todos llevan "Descargar"; solo los PDF llevan "Ver", que abre el documento a pantalla completa con el visor del comunicado (Figma no dibuja esta vista). Los que todavía no se publican van con el ícono apagado, sin botones y con el aviso "Se publicará al cierre".

### Detalle de un proyecto
- **Culminado:** `etiqueta--concluido`, lima con check.
- **En ejecución:** `etiqueta--en-ejecucion`, amarillo con reloj. En la ficha técnica, `ficha-tecnica__dato--en-ejecucion`.
- **Ficha técnica:** clase `ficha-tecnica`. En laptop queda fija a 104 px del borde mientras se lee el contenido; en móvil va en su lugar. Un ícono por dato. La convocatoria enlaza a su página.
- **Video:** clase `video`. Portada con botón de reproducir y logo de YouTube.
- **Testimonio:** clase `testimonio`. Fondo verde con líneas; en móvil solo quedan las líneas de arriba.
- **Galería:** clase `galeria--proyecto`. Las fotos se abren en grande con el mismo visor del flyer, más flechas. Figma no tiene diseño del visor.

### Página Documentos
- **Categorías:** clase `categoria`. Ícono de color, nombre y cuenta. La elegida va en verde noche con la cuenta en amarillo. En laptop quedan fijas a 104 px del borde. En móvil (pedido de NERD) se eligen en un selector a todo el ancho, encima del buscador: clase `selector-categoria`, 48 px de alto, con el ícono, el nombre y la cuenta de la elegida. La lista se abre 6 px debajo, sobre los documentos, y ahí la elegida va con fondo verde claro.
- **Cuántos se muestran:** en laptop, debajo de las categorías; en móvil, junto al año (pedido de NERD).
- **Espacio entre categorías:** 104 px en laptop y 72 px en móvil. Del título a su lista, 24 y 8 px.
- **Buscar y año:** clases `campo-busqueda` y `campo-anio`, con los estados de la sección 5.
- **Actas por año:** desplegables. El botón del que está abierto va en lima.

### Enlace con flecha
Es el enlace estándar de toda la web para llevar a otra página cuando no hace falta un botón, como "Ver todas las noticias". Clase `enlace-circulo`, con el texto dentro de `enlace-circulo__texto`.

| | Medida |
|---|---|
| Texto | Montserrat 600, 16 px, −3 % |
| Color | Lima sobre fondos oscuros. Sobre fondos claros, verde noche (`enlace-circulo--oscuro`) |
| Flecha | Círculo de 32 px con el degradado de marca, a 12 px del texto |
| Zona para tocar | 44 px de alto como mínimo |
| Hover | Una línea de 1 px se dibuja bajo el texto, separada 3 px, y la flecha crece un 10 %. Tiempos en 03-MOTION, sección 7 |
| Focus | La línea se dibuja completa |

## 5. Campos de formulario
Alto 48 px, radio 8 px y 16 px a los lados. El texto va en Montserrat 600, 17 px.

| Estado | Fondo | Borde |
|---|---|---|
| Vacío | #F9F9F7 | Negro al 16 %, 0,75 px |
| Hover | #F9F9F7 | Verde bosque al 45 %, 0,75 px |
| Focus | Blanco | Lima, 1 px |
| Completado | Blanco | Negro al 16 %, 0,75 px. Sin check |
| Error | Blanco | #DE867B, 0,75 px, con el mensaje debajo en #BA5245 |
| Deshabilitado | Como el vacío, atenuado | Como el vacío, atenuado |

**Mensajes de error:** cortos y debajo del campo. "Campo obligatorio." "Elige un asunto." "Escribe tu mensaje." "Acepta la política para enviar." "Elige una opción." "Máximo 10 MB."

**Texto de ejemplo:** gris texto al 75 %, y al 35 % con el cursor en el campo. **Texto escrito por la persona:** verde noche.

Otros mensajes, que Figma no tiene: "Revisa tu nombre.", "Revisa tu celular." (9 dígitos que empiezan en 9), "Revisa tu correo.", "Solo JPG, PNG o PDF." y "No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos a mesadepartes@afslg.org."

La lista desplegable, el área de texto, la casilla, la tarjeta de opción y la zona de carga siguen los mismos estados. Están dibujadas en Figma, 2172:14760. La tarjeta elegida del Buzón se pinta entera de verde bosque, con texto blanco e ícono sobre lima (pedido por NERD; en Figma solo cambia el borde).

## 6. Navbar
Es una sola barra con dos formas: completa al inicio de la página y pastilla en el resto.

| | Laptop | Móvil |
|---|---|---|
| Alto | 60 px | 56 px |
| Fila de arriba (solo completo) | 37 px | no tiene |
| Aire sobre la barra (solo completo) | 10 px | 10 px |
| Ancho del logo arriba de todo | 154 px | 130 px |
| Ancho del logo en la pastilla | 112 px | 98 px |
| Margen a los lados de la pastilla | 24 px | 8 px |
| Margen arriba de la pastilla | 16 px | 8 px |

- En páginas que empiezan sobre fondo crema, el `body` lleva `con-cabecera-clara`: fila de arriba verde bosque, logo a color, enlaces verde noche, página actual en oliva. La pastilla no cambia.
- Fondo `--degradado-navbar`. Sobre secciones verdes, `--degradado-navbar-oscuro`.
- Sin borde. Radio 12 px. En laptop, los botones quedan a 10 px del borde derecho. Sombra hacia abajo en tres capas, `--sombra-flotante`: nítida junto al borde y más amplia debajo. Sobre secciones verdes es más oscura, `--sombra-flotante-oscura`.
- Página activa: la misma línea lima del hover, fija, sin contenedor. Arriba de todo el texto también va en lima. Hover: línea lima de 2 px debajo, sin cambiar el color.
- La pastilla aparece al subir 10 px o más, y al volver al inicio se transforma en el navbar completo.
- "Mesa de partes virtual" y "Proveedores" llevan una flecha diagonal de 14 px, con la clase `con-diagonal`, también en el menú móvil. En hover, la flecha avanza 2 px.

## 7. Detalles de marca
- **Hojas:** adornan esquinas opuestas, abajo a la izquierda y arriba a la derecha. No van sobre texto. En la portada de una noticia van dentro de la foto: el tallo nace del borde y las hojas se ven completas.
- **Sin textos pequeños encima de los títulos** (eyebrows).
- **Íconos:** SVG exportados de Figma. No se mezclan con otra librería. Los que no están en Figma, como los de los datos de una noticia o comunicado, son de Phosphor en estilo relleno (fill).

## 8. Accesibilidad
- El focus siempre se ve, también en enlaces e íconos.
- El error se avisa con texto, no solo con color.
- Cada campo tiene su etiqueta visible. El texto de ejemplo no la reemplaza.
