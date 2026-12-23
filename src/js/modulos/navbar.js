// Navbar: completo al inicio de la página y como pastilla en el resto.
// Se oculta al bajar 80 px, aparece al subir 10 px y, al llegar arriba, la pastilla se transforma en el completo
const SUBIDA = 10;
const BAJADA = 80; // no se va apenas se empieza a bajar
const INICIO = 80; // hasta aquí se ve completo
const ACHICA = 10; // apenas se baja esto, el logo se achica
const CENTRO = 45; // altura de la pastilla donde se mira el tono de la sección

export function iniciarNavbar() {
  const cabecera = document.querySelector('[data-cabecera]');
  if (!cabecera) return;
  const { classList: clases } = cabecera;
  const verdes = [...document.querySelectorAll('[data-tono="oscuro"]')];
  let anterior = Math.max(0, scrollY);
  let giro = anterior; // punto donde cambió la dirección del scroll
  let pedido = 0;

  const alInstante = (cambio) => {
    clases.add('sin-movimiento');
    cambio();
    cabecera.getBoundingClientRect(); // aplica el cambio antes de volver a animar
    clases.remove('sin-movimiento');
  };

  const mostrar = () => {
    const darForma = () => clases.toggle('es-pastilla', scrollY > INICIO);
    const fueraDePantalla = clases.contains('esta-oculta') && !cabecera.getAnimations().length;
    if (fueraDePantalla) alInstante(darForma);
    else darForma();
    clases.remove('esta-oculta');
  };

  const revisar = () => {
    pedido = 0;
    const y = Math.max(0, scrollY);
    if ((y - anterior) * (anterior - giro) < 0) giro = anterior;
    // El logo se achica apenas se empieza a bajar y crece al volver al inicio, junto con el cambio de forma
    if (y > INICIO || (y > anterior && y > ACHICA)) clases.add('con-logo-chico');
    else if (y < anterior || y === 0) clases.remove('con-logo-chico');
    anterior = y;

    if (y <= INICIO || giro - y >= SUBIDA) mostrar();
    else if (y - giro >= BAJADA) clases.add('esta-oculta');

    clases.toggle('es-oscura', verdes.some((seccion) => {
      const { top, bottom } = seccion.getBoundingClientRect();
      return top <= CENTRO && bottom >= CENTRO;
    }));
  };
  addEventListener('scroll', () => { pedido ||= requestAnimationFrame(revisar); }, { passive: true });
  cabecera.addEventListener('focusin', mostrar); // con el teclado siempre se ve
  if (scrollY > INICIO) alInstante(() => clases.add('es-pastilla', 'esta-oculta'));
  revisar();

  // Escape cierra el submenú de Documentos sin mover el foco
  document.querySelectorAll('.submenu').forEach((submenu) => {
    submenu.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Escape') return;
      submenu.classList.add('esta-cerrado');
      submenu.querySelector('a').focus();
    });
    for (const tipo of ['focusout', 'mouseleave']) {
      submenu.addEventListener(tipo, (evento) => {
        if (!submenu.contains(evento.relatedTarget)) submenu.classList.remove('esta-cerrado');
      });
    }
  });
}
