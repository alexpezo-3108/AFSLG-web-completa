const pincel = document.createElement('canvas').getContext('2d');

// Bordes de las letras, sin el aire que la fuente deja a los lados de la palabra
function medirLetras(enlace) {
  const { font, letterSpacing, paddingLeft, paddingRight } = getComputedStyle(enlace);
  const { left, right } = enlace.getBoundingClientRect();
  const inicio = left + parseFloat(paddingLeft);
  if (!('letterSpacing' in pincel)) return { inicio, fin: right - parseFloat(paddingRight) };
  pincel.font = font;
  pincel.letterSpacing = letterSpacing === 'normal' ? '0px' : letterSpacing;
  const letras = pincel.measureText(enlace.textContent.trim());
  return { inicio: inicio - letras.actualBoundingBoxLeft, fin: inicio + letras.actualBoundingBoxRight };
}

// La página actual lleva su línea fija, al ancho exacto de sus letras
function ajustarActual(lista) {
  const actual = lista.querySelector(':scope > li > [aria-current]');
  if (!actual?.offsetWidth) return;
  const { left, right } = actual.getBoundingClientRect();
  const { inicio, fin } = medirLetras(actual);
  actual.style.setProperty('--aire-izquierda', `${inicio - left}px`);
  actual.style.setProperty('--aire-derecha', `${right - fin}px`);
}

// Línea del navbar: aparece bajo la opción señalada, sigue al mouse de una a otra y se recoge al salir
export function iniciarLineaNavbar() {
  const lista = document.querySelector('[data-cabecera] .enlaces-principales');
  if (!lista) return;
  const linea = document.createElement('span');
  linea.className = 'linea-navbar';
  lista.after(linea);
  document.fonts.ready.then(() => ajustarActual(lista));
  matchMedia('(min-width: 1024px)').addEventListener('change', () => ajustarActual(lista));
  let centro = 0;

  const mover = (inicio, fin) => {
    linea.style.setProperty('--inicio', `${inicio}px`);
    linea.style.setProperty('--fin', `${fin}px`);
  };

  const seguir = (opcion) => {
    const borde = lista.getBoundingClientRect().left;
    const letras = medirLetras(opcion.querySelector('a'));
    const inicio = letras.inicio - borde;
    const fin = letras.fin - borde;
    centro = (inicio + fin) / 2;
    if (!linea.classList.contains('esta-visible')) {
      // Primera opción: nace en su centro, no viene desde la última que se señaló
      linea.classList.add('sin-movimiento');
      mover(centro, centro);
      linea.getBoundingClientRect();
      linea.classList.remove('sin-movimiento');
      linea.classList.add('esta-visible');
    }
    mover(inicio, fin);
  };

  const recoger = () => {
    linea.classList.remove('esta-visible');
    mover(centro, centro);
  };

  for (const opcion of lista.children) {
    opcion.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType === 'mouse') seguir(opcion);
    });
    opcion.addEventListener('focusin', ({ target }) => {
      if (target.matches(':focus-visible')) seguir(opcion);
    });
  }
  // Al cambiar de página solo se desliza la línea de la opción actual: la del mouse no se queda en el fade
  addEventListener('pageswap', () => {
    linea.classList.add('sin-movimiento');
    linea.hidden = true;
  });
  addEventListener('pageshow', () => {
    linea.hidden = false;
    recoger();
    linea.getBoundingClientRect();
    linea.classList.remove('sin-movimiento');
  });
  lista.addEventListener('pointerleave', recoger);
  lista.addEventListener('focusout', ({ relatedTarget }) => {
    if (!lista.contains(relatedTarget)) recoger();
  });
}
