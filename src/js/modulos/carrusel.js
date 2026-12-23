// Barra de avance de los carruseles que se deslizan con el dedo
export function iniciarCarruseles() {
  document.querySelectorAll('[data-carrusel]').forEach((carrusel) => {
    const barra = carrusel.nextElementSibling;
    // Con teclado también se recorre, solo cuando hay algo por deslizar
    const revisar = () => {
      const seDesliza = getComputedStyle(carrusel).overflowX === 'auto' && carrusel.scrollWidth > carrusel.clientWidth + 1;
      if (seDesliza) carrusel.tabIndex = 0;
      else carrusel.removeAttribute('tabindex');
    };
    new ResizeObserver(revisar).observe(carrusel);
    carrusel.addEventListener('scroll', () => {
      const recorrido = carrusel.scrollWidth - carrusel.clientWidth;
      barra.style.setProperty('--avance', recorrido > 0 ? carrusel.scrollLeft / recorrido : 0);
    }, { passive: true });
  });
}
