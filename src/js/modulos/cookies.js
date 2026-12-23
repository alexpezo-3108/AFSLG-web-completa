// Aviso de cookies: aparece 1 s después de cargar si la persona aún no eligió.
// La elección queda en localStorage como "todas" o "necesarias". Si más adelante se mide el uso de la web,
// esa herramienta solo debe cargarse cuando el valor sea "todas".
const CLAVE = 'cookies';
const ESPERA = 1000;

const leer = () => {
  try {
    return localStorage.getItem(CLAVE);
  } catch {
    return null; // sin almacenamiento, se pregunta en cada carga
  }
};

const cargada = () => new Promise((listo) => {
  if (document.readyState === 'complete') listo();
  else addEventListener('load', listo, { once: true });
});

// El aviso no aparece encima del preloader
const sinPreloader = () => new Promise((listo) => {
  const { classList: clases } = document.documentElement;
  if (!clases.contains('con-preloader')) {
    listo();
    return;
  }
  const vigia = new MutationObserver(() => {
    if (clases.contains('con-preloader')) return;
    vigia.disconnect();
    listo();
  });
  vigia.observe(document.documentElement, { attributeFilter: ['class'] });
});

export async function iniciarCookies() {
  const aviso = document.querySelector('[data-cookies]');
  if (!aviso || leer()) return;

  aviso.addEventListener('click', async ({ target }) => {
    const boton = target.closest('[data-elegir-cookies]');
    if (!boton) return;
    try {
      localStorage.setItem(CLAVE, boton.dataset.elegirCookies);
    } catch { /* sin almacenamiento, se preguntará de nuevo */ }
    aviso.classList.remove('esta-abierto');
    const salida = aviso.getAnimations().map((animacion) => animacion.finished);
    await Promise.allSettled(salida);
    aviso.remove();
  });

  await Promise.all([cargada(), sinPreloader()]);
  await new Promise((listo) => { setTimeout(listo, ESPERA); });
  aviso.hidden = false;
  aviso.getBoundingClientRect(); // fija la posición de salida antes de moverlo
  aviso.classList.add('esta-abierto');
}
