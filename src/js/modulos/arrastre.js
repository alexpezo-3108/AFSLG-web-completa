// Las tarjetas de Enfoques se agarran y se arrastran.
// Como carrusel (celular) se arrastran con el mouse: con el dedo ya se deslizan solas.
// Como rueda (laptop) giran con el scroll, así que arrastrarlas mueve el scroll dentro de su sección.
import { irAPunto } from '../motion/scroll-suave.js';

const MINIMO = 5; //      px antes de considerarlo un arrastre y no un clic
const IMPULSO = 180; //   ms de recorrido extra al soltar, según la velocidad
const PASOS = 3; //       tarjetas que avanza la rueda en todo su giro
const RUEDA = [.15, .95]; // tramo de --p en que gira la rueda, igual que en secciones-fijas.css

const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

function comoCarrusel(carrusel) {
  const inicio = carrusel.scrollLeft;
  const maximo = carrusel.scrollWidth - carrusel.clientWidth;
  return {
    mover: (dx) => { carrusel.scrollLeft = inicio - dx; },
    // Al soltar termina en la tarjeta más cercana
    soltar(dx, extra) {
      const orilla = parseFloat(getComputedStyle(carrusel).scrollPaddingInlineStart) || 0;
      const lugares = [...carrusel.children].map((tarjeta) => limitar(tarjeta.offsetLeft - carrusel.offsetLeft - orilla, 0, maximo));
      const destino = inicio - dx - extra;
      const left = lugares.reduce((a, b) => (Math.abs(b - destino) < Math.abs(a - destino) ? b : a));
      const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
      carrusel.scrollTo({ left, behavior: quieto ? 'auto' : 'smooth' });
    },
  };
}

function comoRueda(rueda) {
  const seccion = rueda.closest('[data-fija]');
  const { top, height } = seccion.getBoundingClientRect();
  const recorrido = height - innerHeight;
  const [desde, hasta] = RUEDA.map((p) => scrollY + top + p * recorrido);
  const inicio = scrollY;
  const [primera, segunda] = [...rueda.children].map((tarjeta) => tarjeta.getBoundingClientRect());
  const paso = Math.hypot(segunda.x - primera.x, segunda.y - primera.y);
  const proporcion = (hasta - desde) / (paso * PASOS);
  const punto = (dx) => limitar(inicio - dx * proporcion, Math.min(inicio, desde), Math.max(inicio, hasta));
  return {
    mover: (dx) => irAPunto(punto(dx), 0),
    soltar: (dx, extra) => irAPunto(punto(dx + extra), .8),
  };
}

export function iniciarArrastre() {
  document.querySelectorAll('[data-carrusel]').forEach((carrusel) => {
    let arrastre = null;
    let espera;

    const cerrar = () => {
      clearTimeout(espera);
      carrusel.classList.remove('esta-soltando');
    };

    carrusel.addEventListener('pointerdown', (evento) => {
      if (evento.button !== 0 || !evento.isPrimary) return;
      const seDesliza = getComputedStyle(carrusel).overflowX === 'auto';
      if (seDesliza && (evento.pointerType !== 'mouse' || carrusel.scrollWidth <= carrusel.clientWidth + 1)) return;
      if (!seDesliza && getComputedStyle(carrusel).position !== 'absolute') return;
      arrastre = { id: evento.pointerId, x: evento.clientX, ultimo: evento.clientX, hora: evento.timeStamp, velocidad: 0, seDesliza };
    });

    carrusel.addEventListener('pointermove', (evento) => {
      if (evento.pointerId !== arrastre?.id) return;
      const dx = evento.clientX - arrastre.x;
      if (!arrastre.modo) {
        if (Math.abs(dx) < MINIMO) return;
        cerrar();
        carrusel.setPointerCapture(evento.pointerId);
        carrusel.classList.add('esta-arrastrando');
        arrastre.modo = arrastre.seDesliza ? comoCarrusel(carrusel) : comoRueda(carrusel);
      }
      const tiempo = Math.max(1, evento.timeStamp - arrastre.hora);
      arrastre.velocidad = .6 * arrastre.velocidad + .4 * ((evento.clientX - arrastre.ultimo) / tiempo);
      arrastre.ultimo = evento.clientX;
      arrastre.hora = evento.timeStamp;
      arrastre.modo.mover(dx);
    });

    const soltar = (evento) => {
      if (evento.pointerId !== arrastre?.id) return;
      const { modo, x, ultimo, hora, velocidad } = arrastre;
      arrastre = null;
      if (!modo) return;
      // El ajuste a cada tarjeta vuelve cuando el carrusel ya se detuvo, para que no salte
      carrusel.classList.replace('esta-arrastrando', 'esta-soltando');
      carrusel.addEventListener('scrollend', cerrar, { once: true });
      espera = setTimeout(cerrar, 1200);
      const seDetuvo = evento.timeStamp - hora > 80;
      modo.soltar(ultimo - x, seDetuvo ? 0 : velocidad * IMPULSO);
    };
    carrusel.addEventListener('pointerup', soltar);
    carrusel.addEventListener('pointercancel', soltar);
    carrusel.addEventListener('dragstart', (evento) => evento.preventDefault());
  });
}
