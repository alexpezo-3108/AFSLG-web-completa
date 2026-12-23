// Visor de un PDF: página actual, zoom, giro e impresión. Lo usan el comunicado, que en celular se abre en un panel,
// y las listas de documentos (visor-documento.js)
import { crearPanel } from './panel.js';

const ZOOMS = [.5, .75, 1, 1.25, 1.5, 2];
const CERCA = 120; // píxeles que le pueden faltar al visor para estar en su lugar y empezar a mover sus páginas

export function crearVisor(visor) {
  const buscar = (nombre) => visor.querySelector(`[data-visor-${nombre}]`);
  const area = buscar('area');
  const numero = buscar('numero');
  const paginas = () => [...visor.querySelectorAll('[data-visor-pagina]')];
  let zoom = ZOOMS.indexOf(1);
  let giro = 0;

  // La actual es la última que ya pasó la mitad del visor
  const actual = () => {
    const mitad = area.getBoundingClientRect().top + area.clientHeight / 2;
    return Math.max(0, paginas().findLastIndex((pagina) => pagina.getBoundingClientRect().top <= mitad));
  };
  const pintarNumero = () => { numero.textContent = actual() + 1; };
  area.addEventListener('scroll', pintarNumero, { passive: true });

  // El zoom conserva lo que se está mirando al centro
  const cambiarZoom = (nuevo) => {
    if (!ZOOMS[nuevo]) return;
    const x = (area.scrollLeft + area.clientWidth / 2) / area.scrollWidth;
    const y = (area.scrollTop + area.clientHeight / 2) / area.scrollHeight;
    zoom = nuevo;
    visor.style.setProperty('--zoom', ZOOMS[zoom]);
    area.scrollTo({
      left: x * area.scrollWidth - area.clientWidth / 2,
      top: y * area.scrollHeight - area.clientHeight / 2,
      behavior: 'instant',
    });
    buscar('zoom').textContent = `${ZOOMS[zoom] * 100}%`;
    buscar('alejar').setAttribute('aria-disabled', zoom === 0);
    buscar('acercar').setAttribute('aria-disabled', zoom === ZOOMS.length - 1);
    pintarNumero();
  };
  buscar('alejar').addEventListener('click', () => cambiarZoom(zoom - 1));
  buscar('acercar').addEventListener('click', () => cambiarZoom(zoom + 1));

  buscar('girar').addEventListener('click', () => {
    const pagina = paginas()[actual()];
    giro += 90;
    visor.style.setProperty('--giro', `${giro}deg`);
    visor.classList.toggle('esta-acostado', giro % 180 !== 0);
    area.scrollTop += pagina.getBoundingClientRect().top - area.getBoundingClientRect().top - 24;
    pintarNumero();
  });

  buscar('imprimir').addEventListener('click', () => imprimir(paginas().map((pagina) => pagina.querySelector('img'))));

  // Mientras el visor no está en su lugar, la rueda mueve la página. Al terminar el documento, la página sigue.
  // Lenis deja en paz lo que lleva data-lenis-prevent
  area.addEventListener('wheel', ({ deltaX, deltaY }) => {
    const { top, bottom } = visor.getBoundingClientRect();
    const queda = deltaY > 0
      ? top <= CERCA && bottom > innerHeight / 2 && area.scrollTop + area.clientHeight < area.scrollHeight - 1
      : top >= -CERCA && area.scrollTop > 0;
    const deLado = Math.abs(deltaX) > Math.abs(deltaY) && area.scrollWidth > area.clientWidth;
    area.toggleAttribute('data-lenis-prevent', queda || deLado);
  }, { passive: true });

  // Derecho, al 100 % y desde la primera página
  const reiniciar = () => {
    giro = 0;
    visor.style.setProperty('--giro', '0deg');
    visor.classList.remove('esta-acostado');
    cambiarZoom(ZOOMS.indexOf(1));
    area.scrollTo({ left: 0, top: 0, behavior: 'instant' });
    pintarNumero();
  };

  return { pintarNumero, reiniciar };
}

export function iniciarVisorPdf() {
  const visor = document.querySelector('[data-visor]');
  if (!visor) return;
  visor.querySelectorAll('[data-visor-pagina]').forEach((pagina) => {
    const imagen = pagina.querySelector('img');
    pagina.style.setProperty('--proporcion', imagen.getAttribute('height') / imagen.getAttribute('width'));
  });
  const { pintarNumero, reiniciar } = crearVisor(visor);
  const lugar = visor.parentElement;
  const hoja = document.querySelector('[data-panel-visor]');
  const panel = crearPanel(hoja, {
    alCerrar: () => {
      lugar.append(visor);
      reiniciar();
    },
  });
  visor.querySelector('[data-cerrar-panel]').addEventListener('click', panel.cerrar);
  document.querySelector('[data-visor-abrir]').addEventListener('click', (evento) => {
    evento.preventDefault();
    hoja.append(visor);
    panel.abrir();
    pintarNumero();
  });
  // Si la pantalla pasa a laptop con el panel abierto, el visor vuelve a su sitio
  matchMedia('(min-width: 1024px)').addEventListener('change', ({ matches }) => {
    if (matches && hoja.open) hoja.close();
  });
}

async function imprimir(imagenes) {
  const raiz = document.documentElement;
  const copia = document.createElement('div');
  copia.className = 'impresion';
  copia.append(...imagenes.map((imagen) => {
    const hoja = imagen.cloneNode();
    hoja.loading = 'eager'; // también las páginas que todavía no se habían visto
    return hoja;
  }));
  document.body.append(copia);
  await Promise.allSettled([...copia.children].map((imagen) => imagen.decode()));
  raiz.classList.add('esta-imprimiendo');
  addEventListener('afterprint', () => {
    raiz.classList.remove('esta-imprimiendo');
    copia.remove();
  }, { once: true });
  print();
}
