// Confeti del mensaje enviado: sale del dibujo y cae dentro de la tarjeta. Colores de la marca, casi todos verdes
const COLORES = ['--lima', '--lima', '--lima', '--malla-verde', '--malla-verde', '--verde-bosque', '--verde-bosque', '--oliva', '--amarillo'];
const GRAVEDAD = 620;
const FRENO = 1.9;
const DURACION = 4.2; // segundos
const alAzar = (desde, hasta) => desde + Math.random() * (hasta - desde);

function crearPieza(i, x, y, ancho, colores) {
  const angulo = alAzar(-Math.PI * .97, -Math.PI * .03); // hacia arriba, en abanico
  const fuerza = alAzar(.35, 1) * Math.min(1500, 700 + ancho * .8);
  return {
    x, y,
    vx: Math.cos(angulo) * fuerza,
    vy: Math.sin(angulo) * fuerza * .8,
    sale: i % 3 ? 0 : alAzar(.12, .3), // una segunda ola
    lado: ancho < 600 ? alAzar(7, 13) : alAzar(9, 16),
    hoja: i % 3 === 0,
    color: colores[i % colores.length],
    giro: alAzar(0, 6.3), vuelta: alAzar(-5, 5),
    volteo: alAzar(0, 6.3), ritmo: alAzar(4, 10),
  };
}

function dibujar(pincel, { x, y, lado, hoja, color, giro, volteo }, tamano) {
  pincel.save();
  pincel.translate(x, y);
  pincel.rotate(giro);
  pincel.scale(tamano, tamano * Math.cos(volteo)); // da vueltas como un papel
  pincel.fillStyle = color;
  pincel.beginPath();
  if (hoja) {
    pincel.moveTo(-lado, 0);
    pincel.quadraticCurveTo(0, -lado * .9, lado, 0);
    pincel.quadraticCurveTo(0, lado * .9, -lado, 0);
  } else {
    pincel.rect(-lado / 2, -lado * .3, lado, lado * .6);
  }
  pincel.fill();
  pincel.restore();
}

export function lanzarConfeti(tarjeta, origen) {
  const raiz = document.documentElement;
  if (!raiz.classList.contains('con-movimiento')) return;
  const { width: ancho, height: alto, left, top } = tarjeta.getBoundingClientRect();
  const centro = origen.getBoundingClientRect();
  const estilos = getComputedStyle(raiz);
  const colores = COLORES.map((nombre) => estilos.getPropertyValue(nombre).trim());
  const lienzo = document.createElement('canvas');
  const nitidez = Math.min(devicePixelRatio, 2);
  lienzo.className = 'enviado__confeti';
  lienzo.setAttribute('aria-hidden', 'true');
  lienzo.width = ancho * nitidez;
  lienzo.height = alto * nitidez;
  tarjeta.append(lienzo);

  const pincel = lienzo.getContext('2d');
  pincel.scale(nitidez, nitidez);
  const x = centro.left - left + centro.width / 2;
  const y = centro.top - top + centro.height / 2;
  let piezas = Array.from({ length: ancho < 600 ? 80 : 150 }, (_, i) => crearPieza(i, x, y, ancho, colores));
  let antes;
  let tiempo = 0;

  const cuadro = (ahora) => {
    if (!lienzo.isConnected) return; // se tocó "Enviar otro mensaje"
    const paso = Math.min((ahora - (antes ?? ahora)) / 1000, .04);
    antes = ahora;
    tiempo += paso;
    pincel.clearRect(0, 0, ancho, alto);
    const tamano = Math.min(1, (DURACION - tiempo) / .4); // las últimas se encogen
    piezas = piezas.filter((pieza) => pieza.y < alto + 20);
    for (const pieza of piezas) {
      if (tiempo < pieza.sale) continue;
      const freno = Math.exp(-FRENO * paso);
      pieza.vx *= freno;
      pieza.vy = pieza.vy * freno + GRAVEDAD * paso;
      pieza.x += (pieza.vx + Math.sin(pieza.volteo) * 24) * paso;
      pieza.y += pieza.vy * paso;
      pieza.giro += pieza.vuelta * paso;
      pieza.volteo += pieza.ritmo * paso;
      dibujar(pincel, pieza, tamano);
    }
    if (piezas.length && tiempo < DURACION) requestAnimationFrame(cuadro);
    else lienzo.remove();
  };
  requestAnimationFrame(cuadro);
}
