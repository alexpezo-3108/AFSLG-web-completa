// Preloader de Inicio. La foto de la cadena es la misma foto del hero: al crecer, solo se abre su recorte.
import { LINEAS, repetirLineas } from './lineas.js';
import { trasTransicion } from './transicion.js';

// El ritmo que eligió NERD, en milisegundos. Para afinarlo, se cambia aquí.
const AJUSTES = {
  velocidad: .9, //       de todo, también de los textos del hero. 1 es el ritmo de los valores de abajo
  lineasEmpiezan: 80, //  se dibujan en ola
  lineasDuran: 1310,
  trazo: 950, //          lo que tarda en dibujarse cada línea
  hojasEmpiezan: 180, //  entran desde sus esquinas
  hojasDuran: 1670,
  giro: 12, //            grados que giran las hojas al entrar
  fotosEmpiezan: 350, //  la cadena asoma, acelera y frena en la foto del hero
  fotosDuran: 1800,
  arranque: 3, //         más alto: más contenida al inicio y más impulso después
  freno: 4, //            más alto: más suave al llegar
  pausa: -100, //         entre que llega y crece. En negativo, crece mientras termina de frenar
  crece: 700, //          la foto llena la pantalla y empuja a las demás
  textos: -440, //        entran el título, los botones y la cabecera, contado desde que la foto llena la pantalla
};

// Momento en que empieza y termina cada paso
function calcularTiempos(ajustes) {
  const llega = ajustes.fotosEmpiezan + ajustes.fotosDuran;
  const crece = llega + ajustes.pausa;
  const total = crece + ajustes.crece;
  return {
    lineas: [ajustes.lineasEmpiezan, ajustes.lineasEmpiezan + ajustes.lineasDuran],
    hojas: [Math.min(ajustes.hojasEmpiezan, crece), Math.min(ajustes.hojasEmpiezan + ajustes.hojasDuran, crece)],
    cadena: [ajustes.fotosEmpiezan, llega],
    crece: [crece, total],
    velo: [crece + ajustes.crece * .36, total], // el velo del hero se desliza a su lugar
    textos: total + ajustes.textos,
    total,
  };
}
const MAXIMO = 4500; // nunca dura más que esto, contando la espera de las fotos

const CURVAS = {
  linea: 'cubic-bezier(.55, 0, .25, 1)',
  hojas: 'cubic-bezier(.55, 0, .2, 1)',
  crece: 'cubic-bezier(.65, 0, .15, 1)',
};

// Encuadre de la foto del hero dentro de la cadena, según Figma (en fracciones del recuadro)
const ENCUADRE = { ancho: 1.3118, izquierda: 0, arriba: -.334 };
const RADIO = 12;

const raiz = document.documentElement;

// Un tramo que acelera de 0 a 1. Con n más alto, arranca más quieto
const tramo = (u, n) => ((n + 2) * u ** (n + 1) - n * u ** (n + 2)) / 2;

const mostrarHero = () => {
  document.querySelectorAll('[data-entrada]').forEach((pieza) => pieza.classList.add('esta-visible'));
};

const cargada = (imagen) => {
  imagen.loading = 'eager';
  return imagen.decode();
};

const cargarFotos = (preloader) => Promise.all(
  [document.querySelector('[data-hero-foto] img'), ...preloader.querySelectorAll('img')].map(cargada),
);

// El fondo del botón principal se mueve sin parar: no tiene final
const conFinal = (animacion) => animacion.effect.getComputedTiming().endTime !== Infinity;

const irAlRitmo = (animaciones) => animaciones.forEach((animacion) => { animacion.playbackRate = AJUSTES.velocidad; });

const plazo = (ms) => new Promise((_, rechazar) => { setTimeout(rechazar, ms); });

const crearAnimar = (total) => (elemento, cuadros) => elemento.animate(
  cuadros.map(([ms, estilos, easing = 'linear']) => ({ offset: ms / total, easing, ...estilos })),
  { duration: total, fill: 'both' },
);

function animarLinea(animar, linea, i, tiempos, trazo) {
  // Las primeras salen más separadas. La duración varía apenas, para que no parezcan hechas a máquina
  const [empieza, acaba] = tiempos.lineas;
  const [crece, total] = tiempos.crece;
  const orden = i / (LINEAS - 1);
  const dura = trazo * (1 + .08 * Math.sin(i * 2.4));
  const seVa = crece + (total - crece) * .15 * orden;
  const sale = Math.min(empieza + Math.max(0, acaba - empieza - trazo * 1.08) * orden ** .7, seVa);
  const oculta = { strokeDashoffset: 1.01 };
  const entera = { strokeDashoffset: 0 };
  return animar(linea, [
    [0, oculta],
    [sale, oculta, CURVAS.linea],
    [Math.min(sale + dura, seVa), entera],
    [seVa, entera, CURVAS.crece],
    [seVa + (total - crece) * .7, oculta],
    [total, oculta],
  ]);
}

function crearAnimaciones(preloader) {
  const tiempos = calcularTiempos(AJUSTES);
  const animar = crearAnimar(tiempos.total);
  const marco = document.querySelector('[data-hero-foto]');
  const foto = marco.querySelector('img');
  const antes = preloader.querySelector('[data-antes]');
  const despues = preloader.querySelector('[data-despues]');

  const pantalla = preloader.getBoundingClientRect();
  const final = marco.getBoundingClientRect();
  const { offsetWidth: ancho, offsetHeight: alto } = antes.firstElementChild;

  // Recuadro de la foto en la cadena, medido desde el marco final
  const izquierda = pantalla.left + (pantalla.width - ancho) / 2 - final.left;
  const arriba = pantalla.top + (pantalla.height - alto) / 2 - final.top;
  const derecha = final.width - izquierda - ancho;
  const abajo = final.height - arriba - alto;

  // Cuánto se achica la foto para verse como en la cadena
  const escala = (ENCUADRE.ancho * ancho) / foto.offsetWidth;
  const x = izquierda + ENCUADRE.izquierda * ancho - foto.offsetLeft;
  const y = arriba + ENCUADRE.arriba * alto - foto.offsetTop;

  const recorrido = pantalla.right - antes.getBoundingClientRect().left;
  const [sale, llega] = tiempos.cadena;
  const [crece, termina] = tiempos.crece;
  const mover = (px) => ({ transform: `translate3d(${px}px, 0, 0)` });
  const empujar = (px) => ({ translate: `${px}px` });
  // La mayor velocidad coincide con la entrada de la foto del hero por la derecha
  const { arranque, freno } = AJUSTES;
  const parte = 1 - (pantalla.width + ancho) / 2 / recorrido;
  const peso = parte * (arranque + 2);
  const pico = peso / (peso + (1 - parte) * (freno + 2));
  const avanzar = (t) => (t <= pico
    ? parte * tramo(t / pico, arranque)
    : 1 - (1 - parte) * tramo((1 - t) / (1 - pico), freno));
  const PASOS = 60;
  const cadena = (elemento, empuje) => {
    const viaje = Array.from({ length: PASOS + 1 }, (_, i) => {
      const t = i / PASOS;
      return [sale + (llega - sale) * t, mover(recorrido * (1 - avanzar(t)))];
    });
    return [
      animar(elemento, [[0, mover(recorrido)], ...viaje, [termina, mover(0)]]),
      animar(elemento, [[0, empujar(0)], [crece, empujar(0), CURVAS.crece], [termina, empujar(empuje)]]),
    ];
  };

  const recorte = { clipPath: `inset(${arriba}px ${derecha}px ${abajo}px ${izquierda}px round ${RADIO}px)` };
  // Al abrirse, el recorte se pasa lo que mide el radio: así las esquinas salen de la pantalla sin deformarse
  const abierto = { clipPath: `inset(${-RADIO}px ${-RADIO}px ${-RADIO}px ${-RADIO}px round ${RADIO}px)` };
  const encuadre = { transform: `translate(${x}px, ${y}px) scale(${escala})`, transformOrigin: '0 0' };
  const natural = { transform: 'translate(0px, 0px) scale(1)', transformOrigin: '0 0' };

  // Cada capa del velo entra desde donde es más densa. En laptop solo hay una, y viene de la izquierda
  const esLaptop = matchMedia('(min-width: 1024px)').matches;
  const veloFuera = {
    arriba: { transform: 'translate(0%, -34%)' },
    abajo: { transform: esLaptop ? 'translate(-100%, 0%)' : 'translate(0%, 83%)' },
  };
  const quieto = { transform: 'translate(0%, 0%)' };

  // La hoja gira apenas alrededor de su tallo, que es la esquina de abajo a la izquierda
  const hoja = (lado, alza, giro) => ({
    transform: `translate(${lado}%, ${alza}%) translate(-50%, 50%) rotate(${giro}deg) translate(50%, -50%)`,
  });
  const [brota, abierta] = tiempos.hojas;

  return [
    ...cadena(antes, -izquierda - RADIO),
    ...cadena(despues, derecha + RADIO),
    ...cadena(marco, 0),
    animar(marco, [[0, recorte], [crece, recorte, CURVAS.crece], [termina, abierto]]),
    animar(foto, [[0, encuadre], [crece, encuadre, CURVAS.crece], [termina, natural]]),
    ...[...document.querySelectorAll('[data-hero-velo]')].map((velo) => {
      const inicio = veloFuera[velo.dataset.heroVelo];
      return animar(velo, [[0, inicio], [tiempos.velo[0], inicio, CURVAS.crece], [termina, quieto]]);
    }),
    ...[...preloader.querySelectorAll('[data-hoja]')].map((pieza) => animar(pieza, [
      [0, hoja(-96, 92, -AJUSTES.giro)],
      [brota, hoja(-96, 92, -AJUSTES.giro), CURVAS.hojas],
      [abierta, hoja(0, 0, 0), 'ease-in-out'],
      [crece, hoja(0, 0, AJUSTES.giro * .1), CURVAS.crece],
      [termina, hoja(-96, 92, -AJUSTES.giro * .66)],
    ])),
    ...[...preloader.querySelectorAll('[data-lineas]')].flatMap((grupo) => repetirLineas(grupo)
      .map((linea, i) => animarLinea(animar, linea, i, tiempos, AJUSTES.trazo))),
  ];
}

export async function iniciarPreloader() {
  const preloader = document.querySelector('[data-preloader]');
  if (!preloader || !raiz.classList.contains('con-preloader')) {
    preloader?.remove();
    trasTransicion(mostrarHero);
    return;
  }

  const salida = new AbortController();
  let animaciones = [];
  let entradaTextos;

  const terminar = () => {
    if (salida.signal.aborted) return;
    salida.abort();
    clearTimeout(entradaTextos);
    mostrarHero();
    raiz.classList.remove('con-preloader', 'esta-en-marcha');
    animaciones.forEach((animacion) => animacion.cancel());
    preloader.remove();
  };

  // Tocar, hacer scroll o presionar una tecla pasa directo al final
  const saltar = (evento) => {
    if (evento.cancelable && evento.type !== 'keydown') evento.preventDefault();
    terminar();
    document.getAnimations().filter(conFinal).forEach((animacion) => animacion.finish());
  };
  for (const tipo of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    addEventListener(tipo, saltar, { passive: false, signal: salida.signal });
  }
  addEventListener('resize', terminar, { signal: salida.signal });

  try {
    sessionStorage.setItem('preloader-visto', '1');
  } catch { /* sin almacenamiento, se verá de nuevo en la próxima carga */ }
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const { total, textos } = calcularTiempos(AJUSTES);
  const [marca] = performance.getEntriesByName('inicio-preloader');
  const pasado = performance.now() - marca.startTime;
  try {
    await Promise.race([cargarFotos(preloader), plazo(Math.max(0, MAXIMO - total / AJUSTES.velocidad - pasado))]);
  } catch {
    terminar();
    return;
  }
  if (salida.signal.aborted) return;

  animaciones = crearAnimaciones(preloader);
  irAlRitmo(animaciones);
  raiz.classList.add('esta-en-marcha');
  entradaTextos = setTimeout(() => {
    mostrarHero();
    irAlRitmo(document.getAnimations().filter((una) => conFinal(una) && !animaciones.includes(una)));
  }, textos / AJUSTES.velocidad);
  animaciones[0].finished.then(terminar, () => {});
}
