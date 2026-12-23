// Panel que se abre encima de la página: menú móvil y buscador. El movimiento está en su CSS, con .esta-abierto
import { detenerScroll, seguirScroll } from '../motion/scroll-suave.js';

export function crearPanel(panel, { alCerrar } = {}) {
  const raiz = document.documentElement;

  const abrir = () => {
    if (panel.open) return;
    panel.showModal();
    detenerScroll();
    raiz.classList.add('con-panel');
    panel.getBoundingClientRect(); // fija la posición de salida antes de moverlo
    panel.classList.add('esta-abierto');
  };

  const cerrar = async () => {
    panel.classList.remove('esta-abierto');
    // Solo se espera a las transiciones: el fondo del botón principal se mueve sin parar y nunca termina
    const transiciones = panel.getAnimations({ subtree: true }).filter((animacion) => animacion instanceof CSSTransition);
    await Promise.allSettled(transiciones.map((animacion) => animacion.finished));
    if (!panel.classList.contains('esta-abierto')) panel.close();
  };

  panel.querySelectorAll('[data-cerrar-panel]').forEach((pieza) => pieza.addEventListener('click', cerrar));
  panel.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrar();
  });
  panel.addEventListener('close', () => {
    panel.classList.remove('esta-abierto');
    raiz.classList.remove('con-panel');
    seguirScroll();
    alCerrar?.();
  });
  // Al volver atrás, la página guardada no reaparece con el panel abierto
  addEventListener('pageshow', ({ persisted }) => {
    if (persisted && panel.open) panel.close();
  });
  // La rueda del mouse solo mueve la lista del panel, nunca la página de atrás
  panel.addEventListener('wheel', (evento) => {
    const lista = evento.target.closest('[data-lenis-prevent]');
    if (!lista || lista.scrollHeight <= lista.clientHeight) evento.preventDefault();
  }, { passive: false });

  return { abrir, cerrar };
}
