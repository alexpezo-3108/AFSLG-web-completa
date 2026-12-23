// Flyer de una convocatoria en grande. Sin JavaScript, el enlace abre la imagen
import { crearPanel } from './panel.js';

export function iniciarVisorFlyer() {
  const visor = document.querySelector('[data-visor-flyer]');
  if (!visor) return;
  const { abrir } = crearPanel(visor);
  document.querySelector('[data-abrir-flyer]').addEventListener('click', (evento) => {
    evento.preventDefault();
    abrir();
  });
}
