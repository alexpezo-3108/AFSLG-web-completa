// Menú móvil. Sin JavaScript, el botón lleva al menú del footer
import { animarDespliegue } from './despliegue.js';
import { crearPanel } from './panel.js';

export function iniciarMenuMovil() {
  const menu = document.querySelector('[data-menu]');
  if (!menu) return;
  const { abrir } = crearPanel(menu);

  // La X nace justo encima del botón que se tocó y con su mismo fondo
  const copiar = (boton) => {
    const { top, right } = boton.getBoundingClientRect();
    menu.style.setProperty('--boton-arriba', `${top}px`);
    menu.style.setProperty('--boton-derecha', `${document.documentElement.clientWidth - right}px`);
    menu.style.setProperty('--boton-fondo', getComputedStyle(boton).backgroundColor);
  };

  document.querySelectorAll('[data-abrir-menu]').forEach((boton) => {
    boton.setAttribute('role', 'button');
    boton.setAttribute('aria-haspopup', 'dialog');
    boton.addEventListener('click', (evento) => {
      evento.preventDefault();
      evento.stopPropagation();
      copiar(boton);
      abrir();
    });
    boton.addEventListener('keydown', (evento) => {
      if (evento.key !== ' ') return;
      evento.preventDefault();
      boton.click();
    });
  });
  menu.querySelectorAll('details').forEach((detalle) => animarDespliegue(detalle, menu));

  // Si la pantalla pasa a laptop, el menú ya no hace falta
  matchMedia('(min-width: 1024px)').addEventListener('change', ({ matches }) => {
    if (matches && menu.open) menu.close();
  });
}
