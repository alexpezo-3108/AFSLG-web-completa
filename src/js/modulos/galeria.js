// Galería de un proyecto o una noticia. La última foto que se ve dice cuántas faltan. Un clic las abre en grande.
// En un proyecto se ven seis (cinco en celular). En una noticia se ven tres: data-galeria="3"
import { crearPanel } from './panel.js';

const ARRASTRE = 40; // píxeles que se desliza el dedo para cambiar

export function iniciarGaleria() {
  const galeria = document.querySelector('[data-galeria]');
  const visor = document.querySelector('[data-visor-galeria]');
  if (!galeria || !visor) return;
  const fotos = [...galeria.children];
  const VISIBLES = Number(galeria.dataset.galeria) || 6;
  const escena = visor.querySelector('[data-galeria-escena]');
  const numero = visor.querySelector('[data-galeria-numero]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const { abrir } = crearPanel(visor, { alCerrar: () => (fotos[actual].offsetParent ? fotos[actual] : fotos[VISIBLES - 1]).focus() });
  let actual = 0;

  if (fotos.length > VISIBLES) {
    const mas = document.createElement('span');
    const cuantas = document.createElement('strong');
    mas.className = 'galeria__mas';
    const laptop = matchMedia('(min-width: 1024px)');
    // En celular la quinta foto de un proyecto no se ve, así que falta una más
    const contar = () => { cuantas.textContent = `+${fotos.length - VISIBLES + (laptop.matches || VISIBLES < 6 ? 1 : 2)} fotos`; };
    laptop.addEventListener('change', contar);
    contar();
    mas.append(cuantas, 'Ver galería completa');
    fotos[VISIBLES - 1].append(mas);
    fotos[VISIBLES - 1].setAttribute('aria-label', `Ver galería completa, ${fotos.length} fotos`);
  }

  const crear = () => {
    const copia = fotos[actual].querySelector('img, .foto-vacia').cloneNode(true);
    if (copia.matches('img')) {
      copia.loading = 'eager';
      copia.sizes = '100vw';
      // Su forma se sabe desde el inicio: se abre en su tamaño final, aunque la versión grande todavía esté cargando
      copia.style.setProperty('--forma', copia.getAttribute('width') / copia.getAttribute('height'));
    }
    numero.textContent = `${actual + 1} de ${fotos.length}`;
    return copia;
  };

  const mover = (paso) => {
    actual = (actual + paso + fotos.length) % fotos.length;
    const nueva = crear();
    const anterior = escena.lastElementChild;
    if (quieto.matches) {
      escena.replaceChildren(nueva);
      return;
    }
    // Solo queda la que se estaba viendo, aunque se cambie muy rápido
    escena.replaceChildren(anterior, nueva);
    const ancho = `${paso * (escena.clientWidth + 24)}px`;
    const tiempo = { duration: 500, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' };
    nueva.animate({ translate: [ancho, '0px'] }, tiempo);
    anterior.animate({ translate: ['0px', `${-paso * (escena.clientWidth + 24)}px`] }, tiempo)
      .finished.then(() => anterior.remove(), () => {});
  };

  fotos.forEach((foto, i) => foto.addEventListener('click', () => {
    actual = i;
    escena.replaceChildren(crear());
    abrir();
  }));
  visor.querySelectorAll('[data-galeria-mover]').forEach((boton) => {
    boton.addEventListener('click', () => mover(Number(boton.dataset.galeriaMover)));
  });
  visor.addEventListener('keydown', ({ key }) => {
    if (key === 'ArrowRight') mover(1);
    if (key === 'ArrowLeft') mover(-1);
  });

  let inicio = null;
  escena.addEventListener('pointerdown', ({ clientX, isPrimary }) => { inicio = isPrimary ? clientX : null; });
  addEventListener('pointerup', ({ clientX }) => {
    if (inicio === null) return;
    const recorrido = clientX - inicio;
    inicio = null;
    if (Math.abs(recorrido) > ARRASTRE) mover(recorrido < 0 ? 1 : -1);
  });
  addEventListener('pointercancel', () => { inicio = null; });
  escena.addEventListener('dragstart', (evento) => evento.preventDefault());
}
