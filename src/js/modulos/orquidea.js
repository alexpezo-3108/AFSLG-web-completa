// Orquídeas con grosor: apila copias de la silueta detrás de la imagen. Sin JavaScript se ve plana.
// Al hacer clic da una vuelta, que se suma al giro que ya lleve por el scroll o por su entrada
const MITAD = 12; // capas hacia cada lado del centro
const VUELTA = { duration: 1400, easing: 'cubic-bezier(.45, 0, .2, 1)', composite: 'add' };

export function iniciarOrquidea() {
  for (const orquidea of document.querySelectorAll('[data-orquidea]')) {
    for (let z = MITAD - 1; z >= -MITAD; z -= 1) {
      const capa = document.createElement('span');
      capa.className = 'orquidea__capa';
      if (z === -MITAD) capa.classList.add('orquidea__capa--reverso');
      capa.style.setProperty('--z', z);
      orquidea.append(capa);
    }
    if (document.documentElement.classList.contains('con-movimiento')) girarAlClic(orquidea);
  }
}

function girarAlClic(orquidea) {
  let vuelta;
  const zona = orquidea.parentElement;
  zona.classList.add('es-girable');
  zona.addEventListener('click', () => {
    if (vuelta?.playState === 'running') return;
    vuelta = orquidea.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(360deg)' }], VUELTA);
  });
}
