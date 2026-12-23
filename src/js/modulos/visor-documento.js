// "Ver" en una lista de documentos: abre el PDF en grande, encima de la página.
// Sus páginas son imágenes y están en una carpeta con el nombre del archivo: acta.pdf y acta/pagina-1.webp.
// Sin JavaScript, o si no dice cuántas páginas tiene, el enlace abre el PDF en otra pestaña
import { crearPanel } from './panel.js';
import { crearVisor } from './visor-pdf.js';

export function iniciarVisorDocumento() {
  const panel = document.querySelector('[data-panel-documento]');
  if (!panel) return;
  const pieza = (nombre) => panel.querySelector(`[data-documento-${nombre}]`);
  const lista = pieza('paginas');
  const descargar = pieza('descargar');
  const visor = crearVisor(panel.querySelector('.visor'));
  const { abrir } = crearPanel(panel, { alCerrar: () => lista.replaceChildren() });

  const crearPagina = (ruta, numero, nombre) => {
    const pagina = document.createElement('div');
    const imagen = new Image();
    pagina.className = 'visor__pagina';
    pagina.dataset.visorPagina = '';
    imagen.alt = `Página ${numero} de ${nombre}`;
    // La hoja toma la forma de la página cuando carga: vertical, horizontal, A4 o carta
    imagen.addEventListener('load', () => {
      pagina.style.setProperty('--proporcion', imagen.naturalHeight / imagen.naturalWidth);
    });
    imagen.loading = 'lazy'; // hay documentos de más de 100 páginas
    imagen.src = `${ruta}/pagina-${numero}.webp`;
    pagina.append(imagen);
    return pagina;
  };

  document.querySelectorAll('[data-ver-documento]').forEach((enlace) => {
    const total = Number(enlace.dataset.paginas);
    if (!total) return;
    enlace.setAttribute('aria-haspopup', 'dialog');
    enlace.addEventListener('click', (evento) => {
      if (evento.ctrlKey || evento.metaKey || evento.shiftKey) return; // pidió otra pestaña
      evento.preventDefault();
      const archivo = enlace.getAttribute('href');
      const nombre = enlace.dataset.verDocumento;
      const ruta = archivo.replace(/\.pdf$/i, '');
      lista.replaceChildren(...Array.from({ length: total }, (_, i) => crearPagina(ruta, i + 1, nombre)));
      pieza('nombre').textContent = nombre;
      pieza('total').textContent = total;
      panel.setAttribute('aria-label', nombre);
      descargar.href = archivo;
      abrir();
      visor.reiniciar();
    });
  });
}
