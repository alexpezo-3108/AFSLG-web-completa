// Slider del hero: la foto nueva se abre desde el centro sobre la anterior, como en el preloader
const CADA = 6000;
const RADIO = 12; // el recorte se pasa esto al final, así las esquinas salen de la pantalla
const raiz = document.documentElement;

export function iniciarSliderHero() {
  const hero = document.querySelector('[data-hero]');
  const fotos = hero ? [...hero.querySelectorAll('[data-diapositiva]')] : [];
  if (fotos.length < 2) return;

  const contador = hero.querySelector('[data-contador]');
  const pausa = hero.querySelector('[data-pausa]');
  const conMovimiento = raiz.classList.contains('con-movimiento');
  const estilos = getComputedStyle(raiz);
  let actual = 0;
  let enPausa = !conMovimiento;
  let conMouse = false;
  let moviendo = false;
  let transcurrido = 0;

  const mostrar = async (paso) => {
    if (moviendo) return;
    moviendo = true;
    transcurrido = 0;
    const anterior = fotos[actual];
    const siguiente = (actual + paso + fotos.length) % fotos.length;
    const nueva = fotos[siguiente];
    const imagen = nueva.querySelector('img');
    imagen.loading = 'eager';
    try {
      await imagen.decode();
    } catch {
      moviendo = false;
      return;
    }
    actual = siguiente;
    contador.textContent = `0${actual + 1}/0${fotos.length}`;
    nueva.classList.add('es-actual', 'esta-entrando');
    if (conMovimiento) {
      const ritmo = {
        duration: parseFloat(estilos.getPropertyValue('--t-largo')) * 1000,
        easing: estilos.getPropertyValue('--curva-panel'),
      };
      imagen.animate({ transform: ['scale(1.16)', 'scale(1)'] }, ritmo);
      await nueva.animate(
        { clipPath: [`inset(50% round ${RADIO}px)`, `inset(${-RADIO}px round ${RADIO}px)`] },
        ritmo,
      ).finished;
    }
    nueva.classList.remove('esta-entrando');
    anterior.classList.remove('es-actual');
    moviendo = false;
  };

  const pintarPausa = () => {
    pausa.classList.toggle('esta-en-pausa', enPausa);
    pausa.setAttribute('aria-label', enPausa ? 'Reanudar las fotos' : 'Pausar las fotos');
  };

  hero.querySelector('[data-anterior]').addEventListener('click', () => mostrar(-1));
  hero.querySelector('[data-siguiente]').addEventListener('click', () => mostrar(1));
  pausa.addEventListener('click', () => {
    enPausa = !enPausa;
    transcurrido = 0;
    pintarPausa();
  });
  hero.addEventListener('pointerenter', ({ pointerType }) => { conMouse = pointerType === 'mouse'; });
  hero.addEventListener('pointerleave', () => { conMouse = false; });

  // El tiempo solo corre cuando el hero se ve y nadie lo está usando
  const PULSO = 250;
  setInterval(() => {
    const quieto = enPausa || conMouse || document.hidden || scrollY > innerHeight * .6
      || raiz.classList.contains('con-preloader') || raiz.classList.contains('con-panel');
    if (quieto) return;
    transcurrido += PULSO;
    if (transcurrido >= CADA) mostrar(1);
  }, PULSO);
  fotos[0].classList.add('es-actual');
  pintarPausa();
}
