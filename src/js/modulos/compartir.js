// Enlaces para compartir la página que se está viendo, y copiar su dirección
const REDES = {
  whatsapp: (url, titulo) => `https://wa.me/?text=${titulo}%20${url}`,
  facebook: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  linkedin: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
  x: (url, titulo) => `https://twitter.com/intent/tweet?url=${url}&text=${titulo}`,
};
const AVISO = 2000; // milisegundos que se ve el aviso

export function iniciarCompartir() {
  const compartir = document.querySelector('[data-compartir]');
  if (!compartir) return;
  const direccion = location.origin + location.pathname;
  const titulo = encodeURIComponent(document.querySelector('h1').getAttribute('aria-label') ?? document.querySelector('h1').textContent.trim());
  compartir.querySelectorAll('[data-red]').forEach((enlace) => {
    enlace.href = REDES[enlace.dataset.red](encodeURIComponent(direccion), titulo);
  });

  const boton = compartir.querySelector('[data-copiar-enlace]');
  const texto = boton.firstElementChild;
  const original = texto.textContent;
  let espera;
  boton.addEventListener('click', async () => {
    const copiado = await copiar(direccion);
    texto.textContent = copiado ? 'Enlace copiado' : 'No se pudo copiar';
    boton.classList.toggle('esta-copiado', copiado);
    clearTimeout(espera);
    espera = setTimeout(() => {
      texto.textContent = original;
      boton.classList.remove('esta-copiado');
    }, AVISO);
  });
}

async function copiar(direccion) {
  try {
    await navigator.clipboard.writeText(direccion);
    return true;
  } catch {
    return copiarSeleccion(direccion);
  }
}

// Donde el navegador no deja usar el portapapeles directamente, como en una página dentro de otra
function copiarSeleccion(direccion) {
  const foco = document.activeElement;
  const campo = document.createElement('textarea');
  campo.className = 'solo-lectores';
  campo.readOnly = true;
  campo.value = direccion;
  document.body.append(campo);
  campo.select();
  const copiado = document.execCommand('copy');
  campo.remove();
  foco?.focus({ preventScroll: true });
  return copiado;
}
