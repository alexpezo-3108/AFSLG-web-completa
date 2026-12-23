// Ramos de hojas con brisa: el tallo se mece desde su base y cada hoja gira un poco desde donde se une al tallo.
// Dibuja la misma imagen en un lienzo, solo mientras está en pantalla.
// Sin JavaScript o con movimiento reducido queda la imagen quieta
const ANCHO = 840; // medidas de hoja.webp
const ALTO = 560;
const BASE = [210, 530]; // por donde se sostiene el tallo
const TALLO = 2.6; // grados que se mece el ramo entero
const HOJA = 6; // grados que la brisa inclina cada hoja
const TEMBLOR = 2.8; // grados que cada hoja se mueve por su cuenta
const ARRANQUE = 2; // segundos que tarda en tomar fuerza desde la imagen quieta
const DISTANCIA = 1.4; // segundos que tarda la brisa en llegar de un ramo al siguiente
const GRADO = Math.PI / 180;

// union: dónde se junta con el tallo · espera: segundos que tarda en llegarle la brisa · borde: contorno por fuera de la hoja
const HOJAS = [
  { union: [228, 484], espera: 0.35, ritmo: 1.9, borde: [28, 285, 150, 272, 212, 328, 248, 385, 244, 440, 240, 462, 235, 478, 234, 486, 222, 487, 110, 440, 34, 322] }, // abajo a la izquierda
  { union: [267, 388], espera: 0.2, ritmo: 1.5, borde: [160, 90, 210, 95, 300, 185, 317, 250, 310, 330, 290, 370, 277, 389, 257, 389, 215, 325, 160, 240] }, // grande de la izquierda
  { union: [315, 408], espera: 0.45, ritmo: 2.4, borde: [335, 185, 360, 185, 410, 260, 406, 340, 389, 365, 377, 376, 359, 389, 340, 400, 322, 412, 307, 405, 309, 350, 318, 280] }, // clara
  { union: [437, 290], espera: 0.7, ritmo: 1.7, borde: [505, 40, 535, 45, 535, 190, 500, 250, 448, 293, 427, 290, 396, 220, 400, 150] }, // de arriba
  { union: [543, 236], espera: 1, ritmo: 1.3, borde: [540, 190, 590, 110, 660, 55, 800, 55, 780, 130, 700, 215, 620, 240, 552, 247, 536, 231] }, // de la punta
  { union: [443, 346], espera: 0.75, ritmo: 1.6, borde: [436, 338, 500, 282, 560, 266, 650, 285, 725, 340, 650, 385, 560, 398, 500, 375, 441, 354] }, // de la derecha
  { union: [325, 440], espera: 0.5, ritmo: 2.1, borde: [322, 432, 370, 396, 420, 383, 480, 395, 540, 445, 470, 482, 390, 484, 330, 458, 320, 446] }, // de abajo
];

const contornos = HOJAS.map(({ borde }) => {
  const contorno = new Path2D();
  for (let i = 0; i < borde.length; i += 2) contorno.lineTo(borde[i], borde[i + 1]);
  contorno.closePath();
  return contorno;
});

// Ritmos que no coinciden entre sí: la brisa sube, baja y descansa sin que se note una repetición. Va de -1 a 1
const brisa = (t) => (Math.sin(t * 1.05) + .6 * Math.sin(t * 1.7 + 1.3) + .4 * Math.sin(t * .59 + 4)) / 2;

export function iniciarHojasViento() {
  if (!document.documentElement.classList.contains('con-movimiento')) return;
  document.querySelectorAll('[data-viento]').forEach((imagen, orden) => {
    const empezar = () => mecer(imagen, orden * DISTANCIA);
    if (imagen.complete && imagen.naturalWidth) empezar();
    else imagen.addEventListener('load', empezar, { once: true });
  });
}

function mecer(imagen, retraso) {
  const lienzo = document.createElement('canvas');
  const pincel = lienzo.getContext('2d');
  const tallo = quitarHojas(imagen);
  if (!pincel || !tallo) return;
  lienzo.className = imagen.className;
  lienzo.setAttribute('aria-hidden', 'true');
  let pedido = 0;
  let anterior = 0;
  let tiempo = 0;

  const girar = (angulo, [x, y]) => {
    pincel.translate(x, y);
    pincel.rotate(angulo * GRADO);
    pincel.translate(-x, -y);
  };

  const dibujar = () => {
    const fuerza = Math.min(1, tiempo / ARRANQUE) ** 2;
    const ahora = tiempo - retraso + 60;
    const escala = lienzo.width / ANCHO;
    pincel.setTransform(escala, 0, 0, escala, 0, 0);
    pincel.clearRect(0, 0, ANCHO, ALTO);
    pincel.imageSmoothingQuality = 'high';
    girar(fuerza * TALLO * brisa(ahora), BASE);
    pincel.drawImage(tallo, 0, 0, ANCHO, ALTO);
    HOJAS.forEach(({ union, espera, ritmo }, i) => {
      const soplo = brisa(ahora - espera);
      const temblor = Math.sin(ahora * ritmo + i * 2.1) * (.5 + .5 * Math.abs(soplo));
      pincel.save();
      girar(fuerza * (HOJA * soplo + TEMBLOR * temblor), union);
      pincel.clip(contornos[i]);
      pincel.drawImage(imagen, 0, 0, ANCHO, ALTO);
      pincel.restore();
    });
  };

  const avanzar = (ahora) => {
    tiempo += Math.min(50, ahora - anterior) / 1000;
    anterior = ahora;
    dibujar();
    pedido = requestAnimationFrame(avanzar);
  };

  const ajustar = () => {
    const ancho = Math.round(lienzo.clientWidth * Math.min(2, devicePixelRatio || 1));
    if (!ancho || ancho === lienzo.width) return;
    lienzo.width = ancho;
    lienzo.height = Math.round(ancho * ALTO / ANCHO);
    dibujar();
  };

  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  dibujar();
  imagen.replaceWith(lienzo);
  new ResizeObserver(ajustar).observe(lienzo);
  new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(pedido);
    if (!isIntersecting) return;
    anterior = performance.now();
    pedido = requestAnimationFrame(avanzar);
  }).observe(lienzo);
}

// El ramo sin hojas. Cerca de cada unión se deja un poco de hoja, para que no se abra un hueco al girar
function quitarHojas(imagen) {
  const capa = document.createElement('canvas');
  capa.width = ANCHO;
  capa.height = ALTO;
  const pincel = capa.getContext('2d');
  if (!pincel) return null;
  pincel.drawImage(imagen, 0, 0, ANCHO, ALTO);
  pincel.globalCompositeOperation = 'destination-out';
  contornos.forEach((contorno) => pincel.fill(contorno));
  pincel.globalCompositeOperation = 'source-over';
  pincel.beginPath();
  for (const { union: [x, y] } of HOJAS) {
    pincel.moveTo(x + 5, y);
    pincel.arc(x, y, 5, 0, Math.PI * 2);
  }
  pincel.clip();
  pincel.clearRect(0, 0, ANCHO, ALTO);
  pincel.drawImage(imagen, 0, 0, ANCHO, ALTO);
  return capa;
}
