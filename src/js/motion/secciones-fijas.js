// Secciones fijas: mide cuánto se avanzó en cada una y lo deja en --p.
// --llega va de 0 a 1 antes de eso, desde que la sección asoma por abajo hasta que se queda quieta. Las etapas están en secciones-fijas.css
// Una pieza con data-frase="laptop móvil" entra cuando --llega + --p pasa ese punto, y se guarda si se vuelve a subir.
// En Misión es donde termina la orquídea. Zona de influencia tiene varias, una por cada cosa que entra.
// Una pieza con data-entra="laptop móvil" entra sola, una vez, cuando --llega pasa ese punto: las tarjetas de Enfoques
const MARGEN = .02; // evita que parpadee con un scroll mínimo en ese punto

export function iniciarSeccionesFijas() {
  if (!document.documentElement.classList.contains('con-movimiento')) return;
  const secciones = [...document.querySelectorAll('[data-fija]')];
  if (!secciones.length) return;

  const esLaptop = matchMedia('(min-width: 1024px)');
  const aLaVista = new Set();
  let pedido = 0;

  const poner = (seccion, llega, avance) => {
    seccion.style.setProperty('--llega', llega.toFixed(4));
    seccion.style.setProperty('--p', avance.toFixed(4));
    const pieza = seccion.querySelector('[data-entra]:not(.esta-visible)');
    if (pieza && llega >= Number(pieza.dataset.entra.split(' ')[esLaptop.matches ? 0 : 1])) pieza.classList.add('esta-visible');
    for (const frase of seccion.querySelectorAll('[data-frase]')) {
      const [laptop, movil] = frase.dataset.frase.split(' ').map(Number);
      const pasado = llega + avance - (esLaptop.matches ? laptop : movil);
      if (pasado >= 0) frase.classList.add('esta-visible');
      else if (pasado < -MARGEN) frase.classList.remove('esta-visible');
    }
  };

  const medir = () => {
    pedido = 0;
    for (const seccion of aLaVista) {
      const { top, height } = seccion.getBoundingClientRect();
      const recorrido = Math.max(1, height - innerHeight);
      const avance = Math.min(1, Math.max(0, -top / recorrido));
      poner(seccion, Math.min(1, Math.max(0, 1 - top / innerHeight)), avance);
    }
  };
  const pedir = () => {
    pedido ||= requestAnimationFrame(medir);
  };

  const observador = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (isIntersecting) aLaVista.add(target);
      else {
        // Al salir se deja en su extremo, por si el scroll fue muy rápido
        const extremo = target.getBoundingClientRect().top > 0 ? 0 : 1;
        poner(target, extremo, extremo);
        aLaVista.delete(target);
      }
    }
    pedir();
  });
  secciones.forEach((seccion) => observador.observe(seccion));
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
}
