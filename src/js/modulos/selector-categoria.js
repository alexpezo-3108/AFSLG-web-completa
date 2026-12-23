// En móvil, las categorías de Documentos se eligen en una lista que se abre bajo un botón
export function prepararSelector(selector) {
  const boton = selector.querySelector('[data-abrir-categorias]');
  const elegida = selector.querySelector('[data-elegida]');
  const opciones = [...selector.querySelectorAll('[data-categoria]')];
  const estaAbierto = () => boton.getAttribute('aria-expanded') === 'true';

  const abrir = (abre) => {
    boton.setAttribute('aria-expanded', abre);
    selector.classList.toggle('esta-abierto', abre);
  };

  boton.addEventListener('click', () => abrir(!estaAbierto()));
  document.addEventListener('pointerdown', (evento) => {
    if (!selector.contains(evento.target)) abrir(false);
  });
  selector.addEventListener('focusout', ({ relatedTarget }) => {
    if (relatedTarget && !selector.contains(relatedTarget)) abrir(false);
  });
  selector.addEventListener('keydown', (evento) => {
    if (!estaAbierto()) return;
    if (evento.key === 'Escape') {
      abrir(false);
      boton.focus();
    }
    const paso = { ArrowDown: 1, ArrowUp: -1 }[evento.key];
    if (!paso) return;
    evento.preventDefault();
    const actual = opciones.indexOf(document.activeElement);
    const siguiente = actual < 0 ? opciones.findIndex((opcion) => opcion.getAttribute('aria-pressed') === 'true') : actual + paso;
    opciones[siguiente]?.focus();
  });

  return {
    // El botón repite el ícono, el nombre y la cuenta de la categoría elegida
    mostrar: (opcion) => elegida.replaceChildren(...[...opcion.children].map((pieza) => pieza.cloneNode(true))),
    cerrar: () => {
      if (!estaAbierto()) return;
      abrir(false);
      boton.focus({ preventScroll: true });
    },
    // En laptop el botón no se ve: el foco va a la primera categoría
    enfocar: () => (boton.offsetParent ? boton : opciones[0]).focus({ preventScroll: true }),
  };
}
