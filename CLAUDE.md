# AFSLG · web

Web de la Asociación Fondo Social La Granja. HTML, CSS y JavaScript, sin framework ni dependencias.

Lee en orden antes de programar: `00-LEEME.md`, `docs/01-CONTEXTO.md`, `docs/02-ORGANIZACION.md`, `docs/03-MOTION.md` y `docs/04-ESTILOS.md`.

- `npm run dev` abre http://localhost:5173 y rehace la web al guardar. `npm run build` genera `dist/`.
- Figma manda en cómo se ve, `03-MOTION.md` en cómo se mueve y `contenido/` en textos y cifras.
- Primero móvil (375 px), luego laptop (1440 px). Sin fades, salvo el fondo del navbar al llegar arriba, el velo de Misión y el resplandor de los botones.
- Se trabaja por partes: al terminar cada una, se espera la revisión de NERD.
- Para volver a ver el preloader sin abrir otra pestaña: `http://localhost:5173/?preloader`.
