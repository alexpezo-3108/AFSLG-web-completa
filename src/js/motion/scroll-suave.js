// Scroll suave con Lenis. En celular y tablet queda el scroll nativo
import Lenis from '../librerias/lenis.mjs';

const raiz = document.documentElement;
let lenis;

export function iniciarScrollSuave() {
  if (!raiz.classList.contains('con-movimiento')) return;
  lenis = new Lenis({
    autoRaf: true,
    lerp: .1,
    anchors: { offset: -100, duration: 1.2 },
    prevent: () => raiz.classList.contains('con-preloader'),
  });
}

// Lleva a una pieza de la página
export function irA(pieza, separacion = 24) {
  // Se le da la posición ya medida: si la página acaba de moverse, Lenis todavía no lo sabe
  if (lenis) lenis.scrollTo(scrollY + pieza.getBoundingClientRect().top - separacion, { duration: 1.2 });
  else pieza.scrollIntoView();
}

// Lleva a una altura de la página en esos segundos. Con 0, de inmediato
export function irAPunto(y, segundos) {
  if (lenis) lenis.scrollTo(y, segundos ? { duration: segundos } : { immediate: true });
  else scrollTo(0, y);
}

// Para cuando se abre un panel encima de la página
export function detenerScroll() {
  lenis?.stop();
}

export function seguirScroll() {
  lenis?.start();
}
