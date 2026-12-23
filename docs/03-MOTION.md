# 03 · Motion

Cómo se mueve la web de AFSLG. El contexto está en `01-CONTEXTO.md`, las carpetas en `02-ORGANIZACION.md` y los estilos en `04-ESTILOS.md`.

**Estado de cada parte:** ✔ definido · ◐ propuesto, falta probarlo juntos.

## 1. Reglas
1. **Sin fades.** Nada aparece ni desaparece con `opacity`. Tampoco con `filter: blur`. Nueve excepciones pedidas por NERD: el visor de imágenes (sección 7), el hover de los botones oscuros (sección 7), la capa al señalar una publicación de Instagram (sección 7), el menú móvil (sección 7), el cambio de página (sección 7), el fondo del navbar al llegar arriba (sección 7), el velo de Misión (sección 9), el velo del buscador y el resplandor de los botones al pasar el mouse (sección 7).
2. **Solo se desliza, crece o se descubre con una máscara:** `transform` y `clip-path`.
3. **El movimiento acompaña, no hace esperar.** Nadie espera una animación para leer, tocar o enviar.
4. **Una idea por pantalla.** Si se mueve la foto, el texto entra simple. Si hay una sección fija, lo demás queda quieto.
5. **Lo que se lee o se llena no se anima:** formularios, legales, textos largos y listas de documentos. La confirmación de un formulario sí se anima.

No se animan `width`, `height`, `top`, `left` ni `margin`: se traban en celulares de gama media.

## 2. Tiempos y curvas
Van en `src/css/base/variables.css`. No se usan otros valores, salvo en el preloader, que tiene su propia línea de tiempo.

| Variable | Valor | Para qué |
|---|---|---|
| `--t-rapido` | 0,25 s | Navbar, submenús, flechas |
| `--t-medio` | 0,5 s | Menú móvil, filtros, buscador, visor, zoom al pasar el mouse |
| `--t-largo` | 0,9 s | Bloques al entrar y slider |
| `--t-titulo` | 0,75 s | Cada palabra de un título |
| `--paso` | 0,08 s | Retraso entre elementos seguidos |
| `--paso-palabra` | 0,06 s | Retraso entre palabras de un título |
| `--t-pagina` | 0,45 s | Fade entre páginas |
| `--curva-entrada` | `cubic-bezier(.22, 1, .36, 1)` | Lo que entra: sale rápido y frena suave |
| `--curva-resorte` | `cubic-bezier(.3, 1.5, .5, 1)` | Solo títulos: se pasa un poco y regresa |
| `--curva-panel` | `cubic-bezier(.65, 0, .15, 1)` | Paneles que se abren y se cierran |

Lo que se cierra dura un poco menos que lo que se abre: 0,4 s en lugar de 0,5 s.

## 3. Scroll suave ◐
Estilo Framer, con la librería Lenis.

| Ajuste | Valor |
|---|---|
| Suavidad (`lerp`) | 0,1 |
| Celular y tablet | Scroll nativo, sin intervenir |
| Enlaces a una sección | Se desliza en 1,2 s y deja 100 px arriba |
| Menú, buscador o visor abierto | El scroll de la página se detiene |
| Cursor sobre un campo de formulario | La página sigue bajando. Un mensaje largo se recorre por dentro solo mientras se escribe en él, y al terminar sigue la página |

## 4. Fotos: crecen con el scroll ✔
La foto empieza casi completa y termina de abrirse mientras bajas. Si subes, vuelve sobre sus pasos. No tiene duración: sigue al scroll.

| | Al asomar | Al terminar |
|---|---|---|
| Lados | 8 % recortado a cada lado | 0 |
| Arriba y abajo | 6,5 % recortado | 0 |
| Zoom de la foto por dentro | 1,13 | 1 |
| Esquinas | 12 px | 12 px |

- **Empieza** cuando el borde superior de la foto toca el borde inferior de la pantalla.
- **Termina** cuando el centro de la foto llega al 62 % de la altura de la pantalla.
- **Ritmo:** avanza más al inicio y frena al final.
- **Portada de noticia (pedido de NERD):** ya se ve al cargar, así que empieza a crecer desde ahí y no desde el borde de la pantalla (`data-desde-carga`). Al cargar está recortada 5,5 % a cada lado y 4 % arriba y abajo. Sus hojas acompañan el borde.
- **Visor de un comunicado:** no crece, queda fijo (pedido de NERD).
- **El espacio no cambia.** La foto ya ocupa su tamaño final y solo se recorta, así que nada de la página salta.

**Dónde se usa**
| Lugar | Movimiento |
|---|---|
| Foto grande, portada de detalle, foto junto a un texto | Crece con el scroll |
| Tarjetas en grilla y galerías ◐ | Solo el zoom por dentro, de 1,16 a 1. El marco queda quieto y la grilla alineada |
| CTA de mesa de partes | Parallax suave: el paisaje va más lento que la página, las personas un poco más rápido. El texto no se mueve |
| Columna derecha de Contacto | En laptop queda fija a 104 px mientras avanza el formulario y termina a su misma altura |
| Casilla de la política de privacidad | Al marcarla, el verde crece desde el centro, la casilla rebota y el check se dibuja de izquierda a derecha (0,5 s). Al desmarcarla se recoge en 0,25 s |
| Tipo de mensaje del Buzón | Al elegir una tarjeta, el verde se abre desde su círculo hasta llenarla (0,5 s). La anterior se cierra igual |
| Mensaje enviado (Contacto y Buzón) | El dibujo salta con resorte a los 0,15 s y a los 0,35 s suelta confeti: hojas y papeles, casi todos verdes, con algo de amarillo. Título, texto, número y botones suben desde su máscara, uno tras otro. El confeti cae dentro de la tarjeta y termina en 4,2 s como máximo. Sin confeti ni movimiento si la persona pidió reducirlo |
| Ramos de hojas de "¿Qué es?" y del CTA de mesa de partes | Brisa continua: el tallo se mece hasta 2,6° desde su base y cada hoja gira unos grados por su cuenta. La brisa llega primero a un ramo y luego al otro |
| Foto del hero | Quieta al cargar, salvo cuando entra desde el preloader |
| Logos, íconos, flyers, miniaturas y foto de Instagram | Ninguno |

**Código de referencia, ya probado**
```css
.foto { --falta: calc(1 - var(--avance, 1)); overflow: clip; border-radius: 12px; }
.foto--crece {
  clip-path: inset(calc(var(--falta) * 6.5%) calc(var(--falta) * 8%) round 12px);
}
.foto--crece > img { transform: scale(calc(1 + var(--falta) * .13)); }
.foto--zoom  > img { transform: scale(calc(1 + var(--falta) * .16)); }
```
```js
// por cada foto visible, en cada scroll
const r = foto.getBoundingClientRect();
const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.38 + r.height * 0.5)));
foto.style.setProperty('--avance', 1 - (1 - p) ** 2);
```
`--avance` vale 1 por defecto, así la foto se ve completa sin JavaScript.

**Foto de cabecera de un proyecto:** fija, no cambia de tamaño con el scroll.

## 5. Títulos: resorte ✔
Las palabras suben una tras otra desde su máscara, se pasan un poco y regresan a su lugar.

| Ajuste | Valor |
|---|---|
| Duración de cada palabra | 0,75 s |
| Entre palabra y palabra | 0,06 s |
| Curva | `cubic-bezier(.3, 1.5, .5, 1)` |
| Empieza | Cuando el título ya subió 28 % de la pantalla (20 % en secciones fijas). En el borde de abajo no se nota |
| Se repite | No. Una sola vez, también si vuelves a subir |

**Dónde:** el `h1` y los `h2` de todas las páginas, el hero de Inicio y las frases de Misión y Visión. Es un solo estilo para todo el sitio. Los títulos de tarjetas no se animan.

**Código de referencia, ya probado**
```css
.palabra { display: inline-block; clip-path: inset(-.3em -.1em -.2em); }
.palabra__texto { display: inline-block; }

/* Solo con JavaScript y sin movimiento reducido */
.titulo-resorte .palabra__texto { transform: translateY(125%); }
.titulo-resorte.esta-visible .palabra__texto {
  transform: none;
  transition: transform var(--t-titulo) var(--curva-resorte) calc(var(--i) * var(--paso-palabra));
}
```
`--i` es el número de cada palabra, desde 0.

- La máscara deja aire arriba para el rebote y para no cortar tildes ni letras como la "g" o la "q".
- El título completo va en `aria-label` para los lectores de pantalla.
- Se conservan los dos colores del título y sus saltos de línea.
- En títulos de más de 12 palabras, el retraso se reparte para que ninguno tarde más de 1,5 s en total.

## 6. Párrafos, botones y tarjetas ◐
- **Bajada y botón que siguen a un título:** suben desde su máscara, 0,16 s después del título.
- **Párrafos de lectura:** quietos.
- **Tarjetas:** no se desplazan. Solo se mueve la foto por dentro.
- **Cifras de Nosotros:** suben desde su máscara y cuentan de 1 a su valor en 1,6 s, una sola vez (`data-conteo`, pedido por NERD). Las de "¿Qué es?", en el Inicio, empiezan apenas el scroll las mueve, un poco antes de asomar (`data-conteo-marco`). Nunca se ve un 0. El lector de pantalla lee siempre el valor final.

## 7. Interfaz
| Pieza | Movimiento | Tiempo |
|---|---|---|
| Navbar ✔ | Es una sola barra. Se oculta al bajar 80 px y aparece como pastilla al subir 10 px | Sale en 0,45 s, entra en 0,25 s |
| Navbar al llegar arriba ✔ | Los enlaces bajan a su lugar, el logo crece y el fondo de la pastilla desaparece con un fade. | 0,5 s |
| Logo del navbar ✔ | Grande arriba de todo. Se achica apenas se baja 10 px y vuelve a crecer al llegar al inicio | 0,5 s |
| Navbar sobre sección verde ✔ | El tono oscuro se desliza por dentro de la barra | 0,25 s |
| Hover de las opciones del navbar ✔ | Una línea lima crece debajo y sigue al mouse de una opción a otra. El texto no cambia de color. Al salir se recoge | 0,4 s / 0,12 s |
| Página actual en el navbar ✔ | Su opción lleva una línea lima fija de 1 px, arriba de todo y en la pastilla. Arriba de todo el texto también va en lima | Sin movimiento |
| Hover del enlace con flecha, como "Ver todas las noticias" ✔ | Una línea de 1 px se dibuja de izquierda a derecha bajo el texto y la flecha crece un 10 %. Al salir se recoge | 0,5 s / 0,22 s |
| Hover de las noticias ✔ | La tarjeta se aclara un poco. En la destacada se aclara la foto, y la flecha sale por la diagonal mientras entra otra desde abajo a la izquierda. Al salir se devuelve | 0,35 s / 0,55 s |
| Hover de los enlaces del footer ✔ | La línea lima del navbar nace en el centro del enlace y crece hacia los lados. Al salir se recoge | 0,4 s / 0,12 s |
| Hover de las redes del footer ✔ | El ícono sube 5 px y aparece su sombra abajo | 0,35 s |
| Submenú de Documentos ✔ | Se despliega de arriba hacia abajo. En el menú móvil, lo que sigue baja junto con él y al cerrar vuelve a subir | 0,25 s |
| Menú móvil ✔ | El menú y su fondo entran juntos con un fade, y el menú baja 48 px desde arriba. Salen igual. El fondo desenfoca la página 20 px. Las tres líneas del botón giran hasta formar la X, verde noche sobre blanco, y al cerrar vuelven. Pedido de NERD | 0,4 s / 0,3 s |
| Filtros en móvil ✔ | Suben desde abajo | 0,5 s / 0,4 s |
| Botones de filtro ✔ | El elegido cambia de relleno. Las tarjetas que quedan suben 56 px a su lugar, una tras otra | 0,25 s / 0,9 s |
| Cambio de página en listados ✔ | La página vuelve al título de la lista y las tarjetas suben igual que al filtrar | 1,2 s / 0,9 s |
| Slider de noticias destacadas ✔ | Las tarjetas se deslizan y siempre dan la vuelta: con menos de cuatro, el código las repite. No avanza solo. Las de los lados se ven claras y toman color al llegar al centro. También se arrastra | 0,9 s |
| Hover de las noticias en lista ✔ | La foto se aclara y crece un poco, y el círculo con la flecha crece desde cero | 0,35 s / 0,4 s |
| Cabecera clara ✔ | En páginas sin foto arriba, el logo a color se recoge hacia arriba y deja ver el blanco cuando pasa a pastilla | 0,5 s |
| Visor de PDF en celular ✔ | "Abrir documento" lo sube desde abajo a pantalla completa. Al cerrar baja | 0,5 s / 0,4 s |
| Girar el documento ✔ | Las páginas giran 90° hacia la derecha | 0,5 s |
| Copiar enlace ✔ | Un check blanco sobre círculo verde bosque aparece al lado y crece desde cero. A los 2 s se recoge | 0,5 s / 0,25 s |
| Buscador ✔ | El campo baja desde arriba y el velo entra con un fade. Salen igual | 0,5 s / 0,4 s |
| Ver un documento ✔ | El ojo sube el documento desde abajo a pantalla completa, en laptop y celular. Al cerrar baja | 0,5 s / 0,4 s |
| Visor de imágenes: galerías de proyectos y noticias, y flyer ✔ | El fondo y la imagen aparecen juntos con un fade, sin deslizarse. Se va igual. Pedido de NERD | 0,5 s / 0,4 s |
| Aviso de cookies ✔ | Sube desde abajo, 1 s después de cargar. En Inicio espera a que termine el preloader. Al elegir, baja | 0,5 s / 0,4 s |
| Slider del hero ✔ | La foto nueva se abre desde el centro sobre la anterior, y se aleja un poco por dentro. Cambia cada 6 s y se detiene con el mouse encima | 0,9 s |
| Hover de una publicación de Instagram ✔ | Una capa oscura con blur la cubre con un fade, con el ícono y "Ver en Instagram". Sale igual. Solo en laptop. Pedido de NERD, es otra excepción a la regla de los fades | 0,4 s / 0,3 s |
| Curvas de nivel de Instagram ◐ | Al llegar a la sección, la mancha del centro crece desde cero. Luego va soltando líneas: cada una nace en su borde, avanza despacio hacia afuera y se pierde en la orilla. La mancha casi no se mueve. Solo mientras la sección está en pantalla | Mancha 1 s. Una línea nueva cada 5 s |
| Sin resultados ◐ | Aparece de inmediato, sin animación | – |
| Mensajes de error ◐ | Aparecen de inmediato, sin animación | – |
| Fondo del botón principal ◐ | Franjas de color en diagonal que avanzan siempre en la misma dirección y a la misma velocidad. El grano y el texto quedan quietos | 2,4 s por vuelta, sin parar |
| Botón "Enviando…" ✔ | El spinner gira | 0,8 s por vuelta |

**Al pasar el mouse** (solo en equipos con mouse) ◐
- Tarjeta con foto: la foto crece a 1,05 dentro de su marco, en 0,5 s.
- Tarjetas de "Explora más", en laptop: en reposo tienen el mismo alto. Solo crece la señalada, en 0,5 s, y en ella sale el círculo con la flecha, igual que en las noticias en lista (crece desde cero en 0,4 s). También con el teclado.
- Botón principal, botón de vidrio del hero, y lupa y "Contacto" del navbar: solo un resplandor suave alrededor, lima o blanco, que entra en 0,5 s. Pedido de NERD, es la tercera excepción a la regla de los fades. En el principal y en "Contacto", las franjas del fondo avanzan 1,35 veces más rápido; aceleran y frenan en 0,4 s.
- Botones transparentes (suave, con borde, "Ver" de los documentos y los del visor de PDF): sin resplandor. Solo cambia un poco su fondo, como en los filtros. Pedido de NERD.
- "Ver convocatoria" y el botón de descargar un documento (oscuros): el mesh verde entra y sale con un fade de 0,5 s y sus franjas, de tonos muy cercanos, avanzan despacio (5 s por vuelta) mientras el mouse está encima. NERD pidió que el cambio de color se note lo mínimo. En "Ver convocatoria" la flecha entra con el mismo fade y el texto se corre 13 px para quedar centrado. Pedido de NERD, es otra excepción a la regla de los fades.
- Cambios de color: inmediatos.

**Entre páginas:** sin transición. Con conexión lenta, solo sumaría espera.

**Visor de la galería de un proyecto o una noticia:** abre y cierra con el mismo fade que el del flyer. La foto siguiente entra desde el lado de la flecha. También se pasa con las teclas o deslizando el dedo.

**Actas por año:** se abren como el submenú de Documentos en el menú móvil, en 0,25 s: la lista se despliega y lo que sigue baja con ella. Los filtros de Documentos no animan la lista.

**Selector de categorías (Documentos, móvil):** la lista se despliega de arriba hacia abajo con `clip-path` en 0,25 s, sin fade, y la flecha gira.

### Cambio de página ✔
- La página actual se desvanece y la nueva aparece en su lugar, en 0,45 s. Nada cubre la pantalla.
- El navbar está en el mismo lugar en todas las páginas, así que se ve quieto, y la línea de la opción actual se desliza hasta la nueva. Con el menú móvil o el buscador abiertos, se van con el fade.
- Los títulos y lo que entra al abrir esperan 0,26 s, para no competir con el fade (`js/motion/transicion.js`).
- No hay fade al entrar al Inicio con preloader ni con movimiento reducido.
- Lo hace el navegador (View Transitions entre páginas). El permiso está en `parciales/head.html` y los tiempos en `css/motion/transicion.css`. Donde no existe, como en Samsung Internet, la página cambia directo.
- En computadora, los enlaces empiezan a cargar al pasar el mouse, en los navegadores que lo permiten.

## 8. Preloader · Inicio
**La secuencia y los tiempos están ✔ definidos,** rehechos el 23 de diciembre de 2026 a pedido de NERD.

Fondo verde bosque completo, hojas en dos esquinas y, al centro, fotos horizontales en cadena. La cadena se detiene en la misma foto del hero, así el preloader se convierte en la página sin cortes.

Figma laptop: 2212:6493, 2212:6506, 2212:6519, 2212:6532 y 2212:6545. Móvil: 2212:6605, 2212:6618, 2212:6631, 2212:6644 y 2212:6657.

| Tiempo | Qué pasa |
|---|---|
| 0 s | Fondo verde vacío |
| 0,1–1,5 s | Las líneas onduladas se dibujan una tras otra, como una ola: las de arriba desde la izquierda, las de abajo desde la derecha. Van detrás de las fotos |
| 0,2–2,1 s | Las hojas entran desde sus esquinas con un giro de 12° sobre su tallo. Después siguen girando apenas, para que nada quede congelado |
| 0,4–2,4 s | La primera foto asoma muy despacio y la cadena acelera. Su mayor velocidad coincide con la entrada de la foto del hero, y desde ahí frena suave |
| 2,3–3,1 s | La foto del hero crece antes de que la cadena termine de frenar, y empuja a las demás. Las hojas salen por sus esquinas y las líneas se desdibujan por donde empezaron |
| Desde 2,6 s | Entra el título con su resorte, suben el texto y los botones, y baja la cabecera. El título queda en su lugar a los 3,6 s |

Los valores exactos los eligió NERD el 23 de diciembre de 2026 y están en `AJUSTES`, al inicio de `js/motion/preloader.js`.

| | Laptop | Móvil |
|---|---|---|
| Tamaño de cada foto | 400 × 264 px | 260 × 172 px |
| Espacio entre fotos | 20 px | 12 px |
| Radio | 12 px. Llega a 0 cuando la foto llena la pantalla | Igual |
| Ancho de las hojas | 420 px | 210 px |
| Ancho de las líneas | 721 px | 260 px |

**Orden de las fotos:** ganado, equipo, paisaje, comunidad, hero, mirador y riego.

**En móvil,** la foto termina en la parte de arriba del hero, que ya tiene el fondo verde debajo.

**Cuándo aparece**
- Solo en Inicio y solo la primera vez de cada visita (`sessionStorage`).
- No aparece si la persona pidió reducir el movimiento, ni sin JavaScript.
- Nunca pasa de 4,5 s. Si las fotos no cargaron, se salta y muestra la página.
- Si la persona toca, hace scroll o presiona una tecla, pasa directo al final.

**Cómo hacerlo**
- La página ya está cargada debajo. La foto del hero está en su tamaño final y se recorta con `clip-path` hasta el tamaño de la cadena. Al crecer, solo se abre el recorte.
- La cadena se mueve como un solo bloque con `translate`. Al final, cada mitad se empuja hacia su lado.
- Las fotos de la cadena pesan 40 KB o menos cada una. La del hero se carga con prioridad.
- El encuadre de la foto del hero no debe mostrar la fecha impresa de la cámara.
- Mientras dura, el scroll está detenido y los lectores de pantalla no lo leen (`aria-hidden`).

## 9. Secciones fijas ◐
La sección queda quieta en pantalla mientras el scroll mueve lo que hay dentro. Los cuadros están en Figma, página "🧪 Exploraciones y recursos". El movimiento entre cuadros es continuo.

### ¿Qué es la Asociación Fondo Social La Granja? · Inicio
Cuadros 1313:15066 y 1313:15088. Largo total: 240 % de la pantalla. Aprobado por NERD, con el recorrido del título cambiado a su pedido.

| Avance | Qué pasa |
|---|---|
| 0–12 % | Las tres fotos grandes y el título abajo, ya visible al llegar, sin el resorte de los títulos (pedido por NERD) |
| 12–65 % | Las fotos se recogen a los lados |
| 10–34 % | El título sale por el borde izquierdo, en línea recta |
| 36–64 % | El título entra desde la derecha, desde detrás de la foto grande, hasta su lugar |
| 50–75 % | El párrafo sube desde su máscara |
| 70–90 % | Las cifras suben desde su máscara |

**En móvil:** no es fija.

### Misión · Inicio
Cuadros 1762:10, 1762:23 y 1762:36. Largo total: 300 % de la pantalla. Fondo crema entre las fotos.

| Avance | Qué pasa |
|---|---|
| 0–4 % | Solo se ve la foto del equipo, con 24 px de margen alrededor |
| 4–50 % | La foto se aleja y aparecen las otras seis alrededor |
| 4–50 % | Mientras se aleja, un velo verde oscurece todo al mismo ritmo, con un fade |
| Desde antes de llegar hasta 62 % | La orquídea baja con el scroll desde el borde de arriba hasta su lugar sobre la frase. Es la de color del logo, con grosor, y da una vuelta completa mientras baja |
| 63–100 % | Con la orquídea en su lugar, entra "Nuestra misión" y enseguida la frase, con el resorte de los títulos. Si se vuelve a subir, se guardan |

**En móvil:** no es fija. Mosaico quieto. Las fotos entran claras y se oscurecen con un fade mientras baja la orquídea, al mismo ritmo. La frase entra con el resorte de los títulos.

### Rueda de los seis enfoques · Inicio
Cuadros 1870:133, 1870:191, 1870:249, 1870:307 y 1870:365. Largo total: 360 % de la pantalla. Entrada cambiada a pedido de NERD.

| Avance | Qué pasa |
|---|---|
| Al llegar | El título y la bajada entran como los demás textos. La rueda sube y gira 28° hacia la izquierda hasta su posición, sola, en 0,9 s. No sigue al scroll y entra una sola vez |
| 0–15 % | Todo quieto: el título y las tres primeras tarjetas se leen juntos |
| 15–95 % | La rueda gira hacia la izquierda: 16° por tarjeta, 48° en total. El título y la bajada se quedan arriba |
| 95–100 % | Se detiene con "Participación" al centro y "Transparencia" a su derecha |

La rueda mide 3280 px y su centro queda fuera de la pantalla, abajo. Gira toda junta: se rota el contenedor, no cada tarjeta.

**En móvil:** no es fija. Las tarjetas suben solas al llegar y luego son un carrusel que se desliza con el dedo, o arrastrándolo con el mouse, con la barra de avance del diseño.

**En pantallas de 1600 px o más de ancho y hasta 960 de alto (pedido de NERD):** las tarjetas miden 11 % menos y el título baja, para separarse del navbar.

**Arrastrar (pedido de NERD):** en laptop, arrastrar las tarjetas hacia los lados también gira la rueda, porque mueve el scroll dentro de la sección. Está en `js/modulos/arrastre.js`. Si cambia el tramo del giro en `secciones-fijas.css`, se cambia también ahí.

### Zona de influencia · Nosotros ✔
Cuadros 1948:215, 1948:229, 1948:235 y 1956:215. Largo total: 520 % de la pantalla.

| Avance | Qué pasa |
|---|---|
| 0–5 % | El título está fijo y la foto asoma pequeña desde abajo |
| 5–23 % | La foto sube, crece desde el centro y tapa el título hasta llenar la pantalla |
| 23–27 % | Entra el círculo con "14 °C promedio" y la altura, y sube "301 km² de sierra" |
| 27–47 % | El círculo avanza con el scroll. Un punto viaja en su punta hasta "Distrito creado en 1876", que aparece al llegar |
| 54–78 % | La primera foto se va hacia arriba y descubre la segunda, que ya estaba debajo. La imagen sube más lento que su marco |
| 77–98 % | Las líneas salen de Querocoto hacia las ocho comunidades, una tras otra, con el scroll |

Los datos se descubren de su centro hacia los lados. El círculo se dibuja con `stroke-dashoffset`, la única propiedad extra permitida.

La foto se oscurece mientras crece, como en Misión, para que los datos se lean. Los textos entran con el resorte de los títulos cuando el avance llega a su punto (`data-frase`).

**En móvil:** los mismos pasos con el diseño móvil hasta que queda la segunda foto. Ahí el scroll presenta las comunidades una por una (secuencia en Figma: 2318:7343, pedida por NERD). Largo total: 580 % de la pantalla.
- Al inicio solo se ve "Querocoto". Cada comunidad usa un 24 % de pantalla: la línea crece, al llegar crece el punto y el nombre sale deslizándose desde él, en amarillo y 20 % más grande.
- Cuando empieza la siguiente, la anterior pasa a blanco y a su tamaño normal.
- Orden: La Granja, Paraguay, La Pampa, Pacopampa, El Rejo, Las Flores, Checos y El Sauce. Al final quedan las ocho en blanco durante un 33 % de pantalla.
- Todo depende del scroll: al subir se recogen en orden inverso. Con movimiento reducido se ven las ocho desde el inicio.

### El resto de Nosotros ✔
No son secciones fijas. Los estilos están en `motion/nosotros.css`.

| Pieza | Movimiento |
|---|---|
| Portada | Ocupa toda la pantalla. Parallax suave de la foto, solo hacia abajo para no cambiar el encuadre. Al cargar, el título entra con su resorte y las líneas de la esquina se dibujan desde el borde derecho, una tras otra, en 2,4 s (`motion/lineas.js`) |
| "Conoce más" | Los tres chevrons bajan 6 px uno tras otro y vuelven, cada 2,4 s. Sin fades. Al tocarlo, la página se desliza hasta "¿Qué hacemos?" |
| "¿Qué hacemos?" | Las fotos pequeñas no están al llegar: aparecen una por una con el scroll, crecen desde cero y siguen subiendo. Las hojas se mueven con brisa |
| Orquídeas | La misma orquídea con grosor de Misión del Inicio, con los colores del logo. La primera da una vuelta sola, en 1,8 s, apenas entra en pantalla. La de la tarjeta "+8 mil" gira mientras la sección llega. Todas, también la de Misión del Inicio, dan una vuelta en 1,4 s al hacerles clic |
| Tarjetas de cifras | Crecen del 65 % al 100 % mientras la sección llega. Ya están completas cuando ocupa la pantalla |
| Polaroids | Llegan apiladas y se abren en abanico. Al pasar el mouse, la foto se levanta |
| Misión y visión | La foto se abre con el scroll desde su esquina de arriba: la derecha en Misión, la izquierda en Visión |
| Organigrama | Se arma de arriba hacia abajo: caja, línea y siguiente nivel. En móvil la línea baja sin pausas (0,12 s por cargo) y cada tarjeta se descubre al llegar |

`data-aparece` marca lo que entra una sola vez al llegar a la pantalla y no depende del scroll.

## 10. Accesibilidad y rendimiento
- **Si la persona pidió reducir el movimiento** en su equipo: sin scroll suave, sin entradas y las secciones fijas se muestran como bloques normales con su cuadro final.
- **Sin JavaScript:** todo el contenido se ve.
- **Con teclado:** el foco nunca cae en algo que todavía no se ve.
- **El slider** tiene botón para pausar.
- Solo se calculan los elementos que están en pantalla.
- Meta: movimiento fluido en un celular de gama media. Si una sección fija se traba, en móvil se deja quieta.

## 11. Si una sección no se ve bien
Puedes y debes proponer un cambio si un movimiento no funciona en una sección: se traba, distrae, tapa el contenido o no calza con el diseño.

1. **Avisa qué pasa y dónde,** con una captura o un video corto.
2. **Propón una o dos opciones** hechas con las mismas reglas, tiempos y curvas de este documento. Sin fades.
3. **Espera el OK antes de aplicarlo.**
4. **Aplícalo igual en todo el sitio.** Si cambia el movimiento de una foto grande, cambia en todas las fotos grandes. No se dejan excepciones para una sola página.
5. **Actualiza este documento** con lo aprobado.

Si hay que elegir entre un efecto más vistoso en una sección y que todo el sitio se mueva igual, gana lo segundo.

## 12. Archivos
```
src/html/parciales/
└── preloader.html
src/css/motion/
├── preloader.css
├── fotos.css
├── paralaje.css
├── textos.css
├── secciones-fijas.css
└── nosotros.css
src/js/motion/
├── preloader.js
├── scroll-suave.js
├── fotos.js
├── paralaje.js
├── hojas-viento.js
├── textos.js
├── conteo.js            Cifras que cuentan desde 1
├── curvas-de-nivel.js    Olas de Instagram. Los puntos están en curvas-de-nivel-datos.js
└── secciones-fijas.js    ¿Qué es?, Misión, rueda y Zona de influencia. Las etapas están en su CSS
src/js/librerias/
└── lenis.mjs
```
Los movimientos de interfaz (menú, filtros, visor) van en el CSS de su propio componente.

## 13. Orden para probar
1. ✔ Fotos que crecen con el scroll
2. ✔ Títulos con resorte
3. ✔ Preloader
4. Grillas de tarjetas con el zoom por dentro
5. Menú, buscador y visor
6. Misión, rueda y Zona de influencia

## Internet lento

Si los módulos tardan más de 4 s, la página se muestra completa sin animar. Cuando cargan, `js/motion/llegada-tarde.js` devuelve las animaciones a lo que falta ver y deja quieto lo que ya está en pantalla. `construir.mjs` pide todos los módulos desde el inicio (`modulepreload`) para que casi nunca pase.
