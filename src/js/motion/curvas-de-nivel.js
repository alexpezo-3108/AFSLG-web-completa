// Curvas de nivel de Instagram. Al llegar a la sección, la mancha crece desde el centro y luego va soltando líneas:
// cada una nace en su borde, avanza despacio hacia afuera tomando la forma de las curvas del dibujo y se pierde en la orilla.
// Solo se mueve mientras está en pantalla. Sin JavaScript o con movimiento reducido queda el dibujo quieto del CSS
const ANCHO = 1440; // medidas del dibujo original
const ALTO = 900;
const CENTRO = [720, 479.5];
const VUELTA = Math.PI * 2;

// Entrada de la mancha, en segundos
const CRECE = 1;
const RETRASO_BORDE = .1; // la capa de afuera sale un poco después
const SUELTA = .7; // cuándo empieza a soltar líneas

// Avance de las líneas, contado en curvas del dibujo
const PASO = 5; // segundos entre una línea nueva y la siguiente
const IMPULSO = 7; // curvas que avanzan de más al inicio, para que el fondo no tarde en llenarse
const FRENO = 7; // segundos en que se va gastando ese impulso

// Ondulación leve: las del centro casi no se mueven y las de afuera un poco más
const FUERZA = 14; // px
const CADA = 9; // segundos entre una onda y la siguiente
const LARGO = 6; // curvas que abarca una onda

const GROSOR = .7; // px de cada línea
const OPACIDAD = .8; // de las líneas, sobre la que ya tiene todo el dibujo

// Crece rápido, se pasa apenas de su tamaño y vuelve
const crecer = (x) => {
  const y = Math.min(1, Math.max(0, x)) - 1;
  return 1 + 1.8 * y ** 3 + .8 * y ** 2;
};

// Cuántas curvas avanzó la primera línea. Parte de cero y acelera suave
const recorrido = (t) => {
  if (t <= 0) return 0;
  const suave = t < 1 ? t * t * (1 - t / 3) : t - 1 / 3;
  return suave / PASO + IMPULSO * (1 - Math.exp(-suave / FRENO));
};

// Dirección hacia afuera de cada punto. Todas las curvas tienen los mismos puntos en los mismos ángulos
const medirRumbos = ({ puntos }) => {
  const rumbos = [];
  for (let i = 0; i < puntos.length; i += 2) {
    const angulo = Math.atan2(puntos[i + 1] - CENTRO[1], puntos[i] - CENTRO[0]);
    // El último valor desfasa un poco la onda según el lado, para que no salga como un anillo perfecto
    rumbos.push([Math.cos(angulo), Math.sin(angulo), .12 * Math.sin(angulo * 2 + 1) + .06 * Math.sin(angulo * 5)]);
  }
  return rumbos;
};

export function iniciarCurvasDeNivel() {
  const caja = document.querySelector('[data-curvas]');
  if (!caja || !document.documentElement.classList.contains('con-movimiento')) return;

  const lienzo = document.createElement('canvas');
  const pincel = lienzo.getContext('2d');
  if (!pincel) return;
  lienzo.className = 'instagram__olas';
  caja.classList.add('es-viva');
  let curvas = null;
  let rumbos = [];
  let cargando = false;
  let visible = false;
  let llego = false; // la sección ya subió lo suficiente para ver la entrada
  let pedido = 0;
  let anterior = 0;
  let tiempo = 0;
  let ancho = 0;
  let densidad = 1;
  let colores = {};

  const ajustar = () => {
    ancho = Math.min(ANCHO, document.documentElement.clientWidth);
    densidad = Math.min(2, devicePixelRatio || 1);
    lienzo.width = Math.round(ancho * densidad);
    lienzo.height = ALTO * densidad;
    lienzo.style.setProperty('--ancho', `${ancho}px`);
  };

  // Traza la curva que está en la posición s, que puede caer entre dos curvas del dibujo
  const trazar = (s, escala = 1) => {
    const orden = Math.floor(s);
    const mezcla = s - orden;
    const { puntos: cerca } = curvas[orden];
    const { puntos: lejos } = curvas[Math.min(orden + 1, curvas.length - 1)];
    const afuera = Math.min(1, s / 9);
    const alcance = FUERZA * (.05 + .95 * afuera * afuera * (3 - 2 * afuera));
    pincel.beginPath();
    rumbos.forEach(([x, y, desfase], i) => {
      const onda = alcance * Math.sin(VUELTA * (tiempo / CADA - s / LARGO + desfase));
      const px = cerca[i * 2] + (lejos[i * 2] - cerca[i * 2]) * mezcla + x * onda;
      const py = cerca[i * 2 + 1] + (lejos[i * 2 + 1] - cerca[i * 2 + 1]) * mezcla + y * onda;
      pincel.lineTo(CENTRO[0] + (px - CENTRO[0]) * escala, CENTRO[1] + (py - CENTRO[1]) * escala);
    });
    pincel.closePath();
  };

  const dibujar = () => {
    pincel.setTransform(densidad, 0, 0, densidad, ((ancho - ANCHO) / 2) * densidad, 0);
    pincel.clearRect(0, 0, ANCHO, ALTO);
    pincel.strokeStyle = colores.linea;
    pincel.fillStyle = colores.relleno;

    const manchas = curvas.filter(({ relleno }) => relleno);
    manchas.forEach(({ opacidad }, orden) => {
      const escala = crecer((tiempo - orden * RETRASO_BORDE) / CRECE);
      if (escala <= 0) return;
      pincel.globalAlpha = opacidad;
      trazar(orden, escala);
      pincel.fill();
    });

    // Las líneas salen del borde de la mancha, de a una. Nacen finas para no aparecer de golpe
    const borde = manchas.length - 1;
    pincel.globalAlpha = OPACIDAD;
    for (let avance = recorrido(tiempo - SUELTA); avance > 0; avance -= 1) {
      if (borde + avance >= curvas.length - 1) continue;
      pincel.lineWidth = GROSOR * Math.min(1, avance / .6);
      trazar(borde + avance);
      pincel.stroke();
    }
  };

  const cuadro = (ahora) => {
    pedido = 0;
    if (!visible || !llego) return;
    tiempo += Math.min(.05, (ahora - anterior) / 1000);
    anterior = ahora;
    dibujar();
    pedido = requestAnimationFrame(cuadro);
  };

  const empezar = async () => {
    if (cargando) return;
    if (!curvas) {
      cargando = true;
      try {
        curvas = (await import('./curvas-de-nivel-datos.js')).CURVAS;
        rumbos = medirRumbos(curvas[0]);
      } catch {
        caja.classList.remove('es-viva'); // queda el dibujo quieto
        return;
      } finally {
        cargando = false;
      }
      const estilo = getComputedStyle(caja);
      colores = { linea: estilo.getPropertyValue('--linea'), relleno: estilo.getPropertyValue('--relleno') };
      ajustar();
      dibujar();
      caja.append(lienzo);
      addEventListener('resize', () => {
        ajustar();
        dibujar();
      });
    }
    if (!visible || !llego || pedido) return;
    anterior = performance.now();
    pedido = requestAnimationFrame(cuadro);
  };

  // La entrada espera a que el dibujo haya subido; si no, nadie la vería
  const llegada = new IntersectionObserver(([entrada]) => {
    if (!entrada.isIntersecting) return;
    llego = true;
    llegada.disconnect();
    empezar();
  }, { rootMargin: '0px 0px -62%' });
  llegada.observe(caja);

  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    if (visible) empezar();
  }, { rootMargin: '10% 0px' }).observe(caja);
}
