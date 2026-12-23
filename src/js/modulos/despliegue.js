// Un <details> se abre de arriba hacia abajo y lo que sigue baja con él, hasta el borde de "limite"
export function animarDespliegue(detalle, limite) {
  const lista = detalle.querySelector('ul');
  const siguientes = [];
  for (let nivel = detalle; nivel !== limite; nivel = nivel.parentElement) {
    for (let pieza = nivel.nextElementSibling; pieza; pieza = pieza.nextElementSibling) {
      // Lo que flota sobre la página, como el aviso de cookies, no se mueve
      if (!pieza.matches('dialog, script') && getComputedStyle(pieza).position !== 'fixed') siguientes.push(pieza);
    }
  }
  let animaciones = [];

  detalle.querySelector('summary').addEventListener('click', async (evento) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    evento.preventDefault();
    if (animaciones.some((animacion) => animacion.playState === 'running')) return;

    const abre = !detalle.open;
    detalle.open = true;
    detalle.classList.toggle('esta-cerrando', !abre);
    const opciones = { duration: 250, easing: 'cubic-bezier(.22, 1, .36, 1)', direction: abre ? 'normal' : 'reverse' };
    const desde = `translateY(${-lista.offsetHeight}px)`;
    animaciones = [
      lista.animate({ clipPath: ['inset(0 0 100%)', 'inset(0)'] }, opciones),
      ...siguientes.map((pieza) => pieza.animate({ transform: [desde, 'none'] }, opciones)),
    ];
    await Promise.allSettled(animaciones.map((animacion) => animacion.finished));
    detalle.open = abre;
    detalle.classList.remove('esta-cerrando');
  });
}
