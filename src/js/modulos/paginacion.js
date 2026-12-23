// Números de página con flechas. Con muchas páginas deja las cercanas y la última: 1 2 3 … 8
function numeros(actual, total) {
  const cerca = Math.min(Math.max(actual, 2), total - 1);
  return [...new Set([1, cerca - 1, cerca, cerca + 1, total])]
    .filter((numero) => numero >= 1 && numero <= total)
    .sort((a, b) => a - b);
}

export function crearPaginacion(contenedor, alCambiar) {
  const crearFlecha = (nombre, icono, pagina, apagada) => {
    const boton = document.createElement('button');
    const imagen = new Image(18, 18);
    boton.type = 'button';
    boton.className = 'paginacion__flecha';
    boton.setAttribute('aria-label', nombre);
    boton.disabled = apagada;
    imagen.src = `/assets/iconos/${icono}.svg`;
    imagen.alt = '';
    boton.append(imagen);
    boton.addEventListener('click', () => alCambiar(pagina));
    return boton;
  };

  return function pintar(actual, total) {
    contenedor.hidden = total < 2;
    const piezas = [crearFlecha('Página anterior', 'anterior', actual - 1, actual === 1)];
    let previo = 0;
    for (const numero of numeros(actual, total)) {
      if (numero - previo > 1) {
        const puntos = document.createElement('span');
        puntos.textContent = '…';
        piezas.push(puntos);
      }
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'paginacion__numero';
      boton.textContent = numero;
      boton.setAttribute('aria-label', `Página ${numero}`);
      if (numero === actual) boton.setAttribute('aria-current', 'page');
      boton.addEventListener('click', () => alCambiar(numero));
      piezas.push(boton);
      previo = numero;
    }
    piezas.push(crearFlecha('Página siguiente', 'siguiente', actual + 1, actual === total));
    contenedor.replaceChildren(...piezas);
  };
}
