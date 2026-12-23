// Fotos que crecen con el scroll. Deja en --avance cuánto se abrió cada una, de 0 a 1
export function iniciarFotos() {
  if (!document.documentElement.classList.contains('con-movimiento')) return;
  const aLaVista = new Set();
  let pedido = 0;

  const medir = () => {
    pedido = 0;
    const alto = innerHeight;
    const medidas = [...aLaVista].map((foto) => [foto, foto.getBoundingClientRect()]);
    for (const [foto, r] of medidas) {
      let inicio = alto;
      let fin = alto * .62 - r.height * .5;
      // La que ya se ve al cargar empieza desde ahí, para que se note todo su crecimiento
      if ('desdeCarga' in foto.dataset) {
        inicio = Math.min(alto, r.top + scrollY);
        fin = Math.min(fin, inicio - alto * .15);
      }
      const p = Math.min(1, Math.max(0, (inicio - r.top) / (inicio - fin)));
      foto.style.setProperty('--avance', (1 - (1 - p) ** 2).toFixed(4));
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
  document.querySelectorAll('.foto').forEach((foto) => observador.observe(foto));
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
}
