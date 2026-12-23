// Slider de noticias destacadas. Cada tarjeta sabe su lugar respecto a la del centro (--lugar) y el CSS la mueve.
// Siempre da la vuelta. Si hay menos de cuatro, se repiten hasta que alcancen
const VUELTA = 4; // las que hacen falta para que ninguna salte a la vista
const ARRASTRE = 40; // píxeles que se desliza el dedo para cambiar

export function iniciarSliderDestacadas() {
  const slider = document.querySelector('[data-slider]');
  if (!slider) return;
  const visor = slider.querySelector('[data-slider-visor]');
  const avance = slider.querySelector('[data-slider-avance]');
  const estado = slider.querySelector('[data-slider-estado]');
  const controles = slider.querySelector('[data-slider-controles]');
  const flechas = [...slider.querySelectorAll('[data-slider-mover]')];
  let tarjetas = [];
  let total = 0; // sin contar las repetidas
  let lugares = [];
  let actual = 0;

  const ubicar = () => {
    tarjetas.forEach((tarjeta, i) => {
      tarjeta.style.setProperty('--lugar', lugares[i]);
      tarjeta.inert = lugares[i] !== 0;
    });
    [...avance.children].forEach((raya, i) => raya.classList.toggle('esta-activa', i === actual % total));
  };

  // Cambia el lugar de las tarjetas que no se ven, sin animarlas
  const acomodar = (cambio) => {
    const antes = lugares;
    cambio();
    const movidas = tarjetas.filter((_, i) => lugares[i] !== antes[i]);
    movidas.forEach((tarjeta) => tarjeta.classList.add('sin-movimiento'));
    tarjetas.forEach((tarjeta, i) => tarjeta.style.setProperty('--lugar', lugares[i]));
    visor.getBoundingClientRect();
    movidas.forEach((tarjeta) => tarjeta.classList.remove('sin-movimiento'));
  };

  const mover = (paso) => {
    const cuantas = tarjetas.length;
    if (cuantas < 2) return;
    // La que va a entrar espera en el lugar 2 del lado por donde llega
    acomodar(() => {
      lugares = lugares.map((lugar) => {
        if (paso > 0 && lugar < 3 - cuantas) return lugar + cuantas;
        if (paso < 0 && lugar > cuantas - 3) return lugar - cuantas;
        return lugar;
      });
    });
    lugares = lugares.map((lugar) => lugar - paso);
    actual = lugares.indexOf(0);
    ubicar();
    estado.textContent = `Destacada ${(actual % total) + 1} de ${total}`;
  };

  const armar = () => {
    const propias = [...visor.querySelectorAll('[data-publicacion]')];
    total = propias.length;
    tarjetas = [...propias];
    while (total > 1 && tarjetas.length < VUELTA) {
      tarjetas.push(...propias.map((tarjeta) => tarjeta.cloneNode(true)));
    }
    visor.append(...tarjetas.slice(total));
    slider.hidden = !total;
    controles.hidden = total < 2;
    actual = 0;
    lugares = [];
    avance.replaceChildren(...propias.map(() => document.createElement('span')));
    acomodar(() => {
      lugares = tarjetas.map((_, i) => (total > 1 && i === tarjetas.length - 1 ? -1 : i));
    });
    ubicar();
  };

  armar();
  flechas.forEach((flecha) => flecha.addEventListener('click', () => mover(Number(flecha.dataset.sliderMover))));

  // Con el dedo: las tarjetas lo siguen y al soltar pasan a la siguiente
  let inicio = null;
  let recorrido = 0;
  visor.addEventListener('pointerdown', ({ clientX, isPrimary, button }) => {
    recorrido = 0;
    inicio = isPrimary && button === 0 && tarjetas.length > 1 ? clientX : null;
  });
  addEventListener('pointermove', ({ clientX }) => {
    if (inicio === null) return;
    recorrido = clientX - inicio;
    slider.classList.add('esta-arrastrando');
    visor.style.setProperty('--arrastre', `${recorrido}px`);
  });
  const soltar = () => {
    if (inicio === null) return;
    inicio = null;
    slider.classList.remove('esta-arrastrando');
    if (Math.abs(recorrido) > ARRASTRE) mover(recorrido < 0 ? 1 : -1);
    visor.style.removeProperty('--arrastre');
  };
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);
  visor.addEventListener('dragstart', (evento) => evento.preventDefault());

  // Un arrastre no abre la noticia, y un clic en la del costado la trae al centro
  visor.addEventListener('click', (evento) => {
    if (Math.abs(recorrido) > 6) {
      evento.preventDefault();
      return;
    }
    if (evento.target !== visor) return;
    const { left, width } = visor.getBoundingClientRect();
    mover(evento.clientX > left + width / 2 ? 1 : -1);
  });
}
