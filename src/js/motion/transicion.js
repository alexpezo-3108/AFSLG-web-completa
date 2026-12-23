// Lo que entra al abrir la página espera a que el fade entre páginas esté por terminar.
// El fade está en css/motion/transicion.css
const ESPERA = 260; // de los 450 ms del fade

export async function trasTransicion(entrar) {
  // head.html avisa si la página llegó con un fade
  const transicion = await window.llegada;
  if (transicion) {
    try {
      await transicion.ready;
      await new Promise((seguir) => { setTimeout(seguir, ESPERA); });
    } catch { /* el navegador se saltó el fade: no hay nada que esperar */ }
  }
  entrar();
}
