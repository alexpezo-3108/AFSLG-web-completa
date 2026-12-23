// Cifras que cuentan desde 1 hasta su valor cuando entra su texto. Dentro de data-conteo-marco, que se mueve con el scroll
// (¿Qué es?, en el Inicio), empiezan apenas el scroll las mueve, un poco antes de asomar, para que nunca se vea un 0. En el HTML está el número final,
// así que sin JavaScript o con movimiento reducido se ve completo
const DURACION = 1600;
const ANTES = 22; // píxeles que faltan para que asome. En laptop esperan 24 px debajo de su marco (secciones-fijas.css)

function contar(numero, final) {
  const inicio = performance.now();
  const paso = (ahora) => {
    const t = Math.min(1, Math.max(0, (ahora - inicio) / DURACION));
    numero.textContent = Math.max(1, Math.round(final * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

// Llama a la función una vez, cuando la cifra está por asomar en su marco y en la pantalla
function alAsomar(cifra, marco, empezar) {
  const mirar = () => {
    const { top } = cifra.getBoundingClientRect();
    if (top > Math.min(innerHeight, marco.getBoundingClientRect().bottom) + ANTES) return;
    removeEventListener('scroll', mirar);
    empezar();
  };
  addEventListener('scroll', mirar, { passive: true });
}

export function iniciarConteo() {
  if (!document.documentElement.classList.contains('con-movimiento')) return;
  document.querySelectorAll('[data-conteo]').forEach((cifra) => {
    const nodo = [...cifra.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && /\d/.test(n.data));
    const bloque = cifra.closest('.sube');
    const marco = cifra.closest('[data-conteo-marco]');
    if (!nodo || !(bloque || marco)) return;
    const [digitos] = nodo.data.match(/\d+/);
    const resto = nodo.splitText(nodo.data.indexOf(digitos));
    resto.splitText(digitos.length);

    // El lector de pantalla lee siempre el valor final
    const numero = document.createElement('span');
    const lectura = document.createElement('span');
    numero.className = 'conteo';
    numero.setAttribute('aria-hidden', 'true');
    numero.textContent = '1';
    lectura.className = 'solo-lectores';
    lectura.textContent = digitos;
    resto.replaceWith(numero, lectura);

    const empezar = () => contar(numero, Number(digitos));
    if (marco) alAsomar(cifra, marco, empezar);
    else bloque.addEventListener('texto-entra', empezar, { once: true });
  });
}
