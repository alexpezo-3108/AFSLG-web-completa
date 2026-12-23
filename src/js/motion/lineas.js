// Líneas onduladas: son la misma, repetida hacia afuera
export const LINEAS = 23;
const ENTRE_LINEAS = 4.8914;

// Completa cada grupo a partir de su única línea
export function repetirLineas(grupo) {
  const [primera] = grupo.children;
  for (let i = grupo.children.length; i < LINEAS; i += 1) {
    const linea = primera.cloneNode();
    linea.setAttribute('transform', `translate(0 ${-i * ENTRE_LINEAS})`);
    linea.style.setProperty('--i', i);
    grupo.append(linea);
  }
  return [...grupo.children];
}

// Las de una sección. Las del preloader las prepara preloader.js y el dibujo está en motion/nosotros.css
export function iniciarLineas() {
  document.querySelectorAll('[data-lineas][data-entrada]').forEach(repetirLineas);
}
