import { trasTransicion } from './transicion.js';

// Los textos entran cuando ya subieron esta parte de la pantalla: más abajo nadie los ve moverse
const SUBIDO = '28%';
const SUBIDO_FIJA = '20%'; // en una sección fija el título puede quedarse quieto más abajo

// Separa cada título en palabras, para que suban una tras otra
function separar(titulo) {
  const texto = titulo.textContent.trim().replace(/\s+/g, ' ');
  const nodos = [];
  const recorrido = document.createTreeWalker(titulo, NodeFilter.SHOW_TEXT);
  while (recorrido.nextNode()) nodos.push(recorrido.currentNode);

  let numero = 0;
  for (const nodo of nodos) {
    const trozos = document.createDocumentFragment();
    for (const parte of nodo.data.split(/(\s+)/)) {
      if (!parte.trim()) {
        trozos.append(parte);
        continue;
      }
      const mascara = document.createElement('span');
      const palabra = document.createElement('span');
      mascara.className = 'palabra';
      mascara.setAttribute('aria-hidden', 'true');
      palabra.className = 'palabra__texto';
      palabra.textContent = parte;
      palabra.style.setProperty('--i', numero);
      numero += 1;
      mascara.append(palabra);
      trozos.append(mascara);
    }
    nodo.replaceWith(trozos);
  }
  // En títulos de más de 12 palabras el retraso se reparte, para que ninguno pase de 1,5 s
  if (numero > 12) titulo.style.setProperty('--paso-palabra', `${.75 / (numero - 1)}s`);
  if (titulo.matches('h1, h2')) {
    titulo.setAttribute('aria-label', texto);
  } else {
    // Un párrafo no admite aria-label: el texto completo va oculto a la vista
    const lectura = document.createElement('span');
    lectura.className = 'solo-lectores';
    lectura.textContent = texto;
    titulo.append(lectura);
  }
  titulo.classList.add('esta-listo');
}

export function iniciarTextos() {
  if (!document.documentElement.classList.contains('con-movimiento')) return;
  document.querySelectorAll('.titulo-resorte').forEach(separar);

  // Cada texto entra una sola vez, y también las piezas con data-aparece. El hero lo muestra preloader.js y los que tienen data-frase, secciones-fijas.js
  const crearObservador = (subido) => new IntersectionObserver((entradas, observador) => {
    for (const { target, isIntersecting, boundingClientRect } of entradas) {
      if (!isIntersecting && boundingClientRect.top > 0) continue;
      target.classList.add('esta-visible');
      target.dispatchEvent(new Event('texto-entra')); // lo espera conteo.js
      observador.unobserve(target);
    }
  }, { threshold: .12, rootMargin: `0px 0px -${subido}` });
  const general = crearObservador(SUBIDO);
  const enFija = crearObservador(SUBIDO_FIJA);
  // data-aparece="10%" cambia cuánto debe subir la pieza
  trasTransicion(() => document.querySelectorAll('.titulo-resorte, .sube, [data-aparece]').forEach((pieza) => {
    if (pieza.matches('[data-entrada], [data-frase]')) return;
    if (pieza.dataset.aparece) crearObservador(pieza.dataset.aparece).observe(pieza);
    else (pieza.closest('[data-fija]') ? enFija : general).observe(pieza);
  }));
}
