// Con internet lento, head.html muestra todo a los 4 s sin esperar a los módulos.
// Cuando por fin cargan, las animaciones vuelven para lo que falta ver. Lo que ya está en pantalla se queda quieto
export function recuperarMovimiento() {
  const raiz = document.documentElement;
  if (raiz.classList.contains('con-movimiento') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const vistas = [...document.querySelectorAll('.titulo-resorte, .sube, [data-aparece], [data-entrada], [data-entra]')]
    .filter((pieza) => pieza.getBoundingClientRect().top < innerHeight);
  raiz.classList.add('con-movimiento');
  vistas.forEach((pieza) => pieza.classList.add('esta-visible'));
}
