// Botón principal y corto: al pasar el mouse, las franjas del fondo avanzan más rápido.
// Se cambia la velocidad de la animación del CSS poco a poco: cambiar su duración la haría saltar
const RAPIDO = 1.35; // veces la velocidad normal
const CAMBIO = 400; // milisegundos que tarda en acelerar o frenar

const OSCUROS = '.tarjeta-convocatoria, .fila-documento__boton--descargar';
const ESPERA = 70; // milisegundos para saber si el dedo toca o desliza la página
const SE_VE = 400; // milisegundos que queda presionado después de un toque corto

// En pantallas táctiles, el botón oscuro se ve presionado al tocarlo. Al deslizar la página, no
function mostrarToque() {
  let tocado = null;
  let reloj = 0;
  const marcar = () => tocado?.classList.add('esta-presionado');
  const soltar = () => {
    clearTimeout(reloj);
    tocado?.classList.remove('esta-presionado');
    tocado = null;
  };
  document.addEventListener('touchstart', ({ target }) => {
    soltar();
    tocado = target.closest(OSCUROS);
    reloj = setTimeout(marcar, ESPERA);
  }, { passive: true });
  document.addEventListener('touchmove', soltar, { passive: true });
  document.addEventListener('touchcancel', soltar);
  document.addEventListener('touchend', () => {
    clearTimeout(reloj);
    marcar();
    reloj = setTimeout(soltar, SE_VE);
  });
}

export function iniciarBotonMesh() {
  mostrarToque();
  if (!document.documentElement.classList.contains('con-movimiento')) return;
  document.querySelectorAll('.boton--principal, .boton--corto').forEach((boton) => {
    let pedido = 0;

    const llevarA = (meta) => {
      cancelAnimationFrame(pedido);
      const mesh = boton.getAnimations().find((animacion) => animacion.animationName === 'avanza-boton');
      if (!mesh) return;
      const desde = mesh.playbackRate;
      const inicio = performance.now();
      const paso = (ahora) => {
        const avance = Math.min(1, Math.max(0, (ahora - inicio) / CAMBIO));
        mesh.playbackRate = desde + (meta - desde) * avance;
        if (avance < 1) pedido = requestAnimationFrame(paso);
      };
      pedido = requestAnimationFrame(paso);
    };

    boton.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType === 'mouse') llevarA(RAPIDO);
    });
    boton.addEventListener('pointerleave', () => llevarA(1));
  });
}
