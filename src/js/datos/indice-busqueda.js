// Lo que encuentra el buscador. Solo va lo que existe en la web.
// tipo: documentos, convocatorias, proyectos, noticias o paginas. "claves" son otras palabras con las que alguien lo buscaría.
// Los documentos, las convocatorias, los proyectos y las noticias los agrega construir.mjs desde src/datos/, donde están las marcas de abajo.
export const indice = [
  /* documentos */
  /* convocatorias */
  /* proyectos */
  /* noticias */
  { tipo: 'paginas', titulo: 'Noticias', detalle: 'Página', enlace: '/noticias', claves: 'comunicados' },
  { tipo: 'paginas', titulo: 'Convocatorias', detalle: 'Página', enlace: '/convocatorias', claves: 'proveedores procesos de selección' },
  { tipo: 'paginas', titulo: 'Proyectos', detalle: 'Página', enlace: '/proyectos', claves: 'obras' },
  { tipo: 'paginas', titulo: 'Documentos', detalle: 'Página', enlace: '/documentos', claves: 'transparencia' },
  /* secciones de documentos */
  { tipo: 'paginas', titulo: 'Nosotros', detalle: 'Página', enlace: '/nosotros', claves: 'asociación fondo social la granja afslg misión visión cifras zona de influencia comunidades organigrama equipo' },
  { tipo: 'paginas', titulo: 'Mesa de partes virtual', detalle: 'Página', enlace: '/contacto', claves: 'contacto consulta propuesta sugerencia correo' },
  { tipo: 'paginas', titulo: 'Quejas y sugerencias', detalle: 'Página', enlace: '/buzon', claves: 'buzón reclamos' },
  { tipo: 'paginas', titulo: 'Política de privacidad', detalle: 'Página', enlace: '/privacidad', claves: 'cookies datos personales' },
  { tipo: 'paginas', titulo: 'Términos y condiciones', detalle: 'Página', enlace: '/terminos', claves: 'legal uso del sitio' },
];
