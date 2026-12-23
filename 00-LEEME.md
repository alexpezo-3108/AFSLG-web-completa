# 00 · Léeme primero

Web nueva de la Asociación Fondo Social La Granja (AFSLG). Se programa desde cero. No se usa nada del MVP anterior.

## 1. Documentos, en orden de lectura
| Documento | Qué responde |
|---|---|
| `docs/01-CONTEXTO.md` | Qué es la AFSLG, para quién es la web, qué páginas tiene y de dónde sale el contenido |
| `docs/02-ORGANIZACION.md` | En qué carpeta va cada cosa y cómo se nombra |
| `docs/03-MOTION.md` | Cómo se mueve el sitio y cuánto dura cada movimiento |
| `docs/04-ESTILOS.md` | Colores, tipografía, medidas y estados |
| `docs/05-ANTES-DE-PUBLICAR.md` | Lo que falta conectar y confirmar antes de publicar |
| `contenido/AFSLG-proyectos-y-noticias.md` | Los textos del cliente |
| `contenido/AFSLG-noticias-titulos-y-bajadas.md` | Títulos cortos y bajadas, por validar con el cliente |

**Diseño:** https://www.figma.com/design/dnDDlxukg6LRvkaCDyBqOm/AFSLG, página "🌐 Sitio completo / Final".

**Si algo no coincide:** Figma manda en cómo se ve, `03-MOTION.md` en cómo se mueve y los archivos de `contenido/` en textos y cifras. Si aun así hay duda, pregunta.

## 2. Cómo trabajamos
1. Por partes. Al terminar cada una, te detienes y esperas revisión.
2. Primero móvil (375 px) y luego laptop (1440 px).
3. Si una sección no se ve bien, propones una mejora y esperas el OK. Lo aprobado se aplica igual en todo el sitio.
4. No se inventan textos, cifras ni fechas.
5. Sin fades.

## 3. Primera entrega
1. Las carpetas de `02-ORGANIZACION.md`, con `npm run dev` y `npm run build` funcionando.
2. Un `CLAUDE.md` corto en la raíz, que apunte a estos documentos.
3. Variables, fuentes, botones y campos.
4. Cabecera, navbar flotante, menú móvil y footer.
5. **Inicio** completo, con su preloader.

Ahí te detienes.

**Está lista cuando:**
- Se ve como Figma en 375 y en 1440 px, y no se rompe en los anchos intermedios.
- No hay scroll horizontal ni errores en la consola.
- Se puede recorrer con el teclado.
- Con movimiento reducido, y también sin JavaScript, se ve todo el contenido.

## 4. Mensaje para empezar
```
Lee 00-LEEME.md y los cuatro documentos de docs/, en orden. Es una web nueva:
no uses nada del MVP ni de otros repos.

Antes de programar, dime en pocas líneas qué entendiste, qué te falta y en qué
orden harás la primera entrega. Espera mi OK.
```
