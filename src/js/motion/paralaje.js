// Parallax: deja en --paralaje el paso de cada sección por la pantalla, de 0 (asoma por abajo) a 1 (sale por arriba).
// Cuánto se mueve cada capa está en paralaje.css
export function iniciarParalaje() {
  if (!document.documentElement.classList.contains('con-movimiento')) return;
  const aLaVista = new Set();
  let pedido = 0;

  const medir = () => {
    pedido = 0;
    const medidas = [...aLaVista].map((seccion) => [seccion, seccion.getBoundingClientRect()]);
    for (const [seccion, { top, height }] of medidas) {
      const paso = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + height)));
      seccion.style.setProperty('--paralaje', paso.toFixed(4));
    }
  };
  const pedir = () => {
    pedido ||= requestAnimationFrame(medir);
  };

  const observador = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (isIntersecting) aLaVista.add(target);
      else aLaVista.delete(target);
    }
    pedir();
  }, { rootMargin: '10% 0px' });
  document.querySelectorAll('[data-paralaje]').forEach((seccion) => observador.observe(seccion));
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
}
