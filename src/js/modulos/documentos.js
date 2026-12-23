// Documentos: categoría, año y búsqueda. Todo sale de los documentos que hay en la página
import { irA } from '../motion/scroll-suave.js';
import { animarDespliegue } from './despliegue.js';
import { prepararSelector } from './selector-categoria.js';
import { simplificar } from './simplificar.js';

const DEBAJO_DEL_NAVBAR = 104;

const contar = (total, nombre) => `${total} ${nombre}${total === 1 ? '' : 's'}`;

export function iniciarDocumentos() {
  const pagina = document.querySelector('[data-documentos]');
  if (!pagina) return;
  const buscar = (nombre) => pagina.querySelector(`[data-${nombre}]`);
  const todos = (nombre) => [...pagina.querySelectorAll(`[data-${nombre}]`)];
  const campo = buscar('busqueda');
  const anio = buscar('filtro-anio');
  const selector = prepararSelector(buscar('selector-categoria'));
  const botones = todos('categoria');
  const vacio = buscar('vacio');
  const resumenes = todos('resumen');
  const actas = todos('anio-actas');
  const abiertas = actas.filter((detalle) => detalle.open);
  const grupos = todos('grupo').map((elemento) => {
    const filas = [...elemento.querySelectorAll('[data-documento]')].map((fila) => ({
      fila,
      anio: fila.dataset.anio,
      texto: ` ${simplificar(`${fila.querySelector('[data-nombre]').textContent} ${fila.dataset.anio}`)}`,
    }));
    return { elemento, nombre: elemento.dataset.grupo, filas };
  });
  const filas = grupos.flatMap((grupo) => grupo.filas);
  let categoria = '';

  const visiblesEn = (elemento) => elemento.querySelectorAll('[data-documento]:not([hidden])').length;

  const pintar = () => {
    const palabras = simplificar(campo.value).split(' ').filter(Boolean);
    let total = 0;
    let categorias = 0;
    grupos.forEach(({ elemento, nombre, filas: suyas }) => {
      suyas.forEach(({ fila, anio: suyo, texto }) => {
        // Cada palabra escrita debe ser el inicio de alguna palabra del documento
        fila.hidden = Boolean(categoria && categoria !== nombre) || Boolean(anio.value && anio.value !== suyo)
          || !palabras.every((palabra) => texto.includes(` ${palabra}`));
      });
      const visibles = visiblesEn(elemento);
      elemento.hidden = !visibles;
      total += visibles;
      categorias += visibles ? 1 : 0;
    });

    // Si se busca o se elige un año, las actas encontradas quedan a la vista
    const buscando = Boolean(palabras.length || anio.value);
    actas.forEach((detalle) => {
      detalle.hidden = !visiblesEn(detalle);
      detalle.open = buscando ? !detalle.hidden : abiertas.includes(detalle);
    });
    todos('cuenta').forEach((cuenta) => {
      cuenta.textContent = contar(visiblesEn(cuenta.closest('details, [data-grupo]')), cuenta.dataset.cuenta);
    });

    botones.forEach((boton) => boton.setAttribute('aria-pressed', boton.dataset.categoria === categoria));
    selector.mostrar(botones.find((boton) => boton.dataset.categoria === categoria));
    vacio.hidden = total > 0;
    // En laptop va debajo de las categorías; en móvil, corto y junto al año
    const encontrados = contar(total, 'documento');
    resumenes.forEach((resumen) => {
      const largo = resumen.classList.contains('documentos__resumen--lado');
      resumen.textContent = largo ? `Mostrando ${encontrados}${total ? ` en ${contar(categorias, 'categoría')}` : ''}` : encontrados;
    });
  };

  // Si ya se bajó por la lista, vuelve a su inicio
  const volver = () => {
    if (pagina.getBoundingClientRect().top < 0) irA(pagina, DEBAJO_DEL_NAVBAR);
  };

  const elegir = (nueva) => {
    categoria = nueva;
    pintar();
  };

  // El menú lleva a /documentos#marco-normativo: se abre con esa categoría elegida.
  // El buscador lleva a /documentos#dl-996: además, baja hasta ese documento
  const leerDireccion = () => {
    const pedida = location.hash.slice(1);
    const documento = filas.find(({ fila }) => fila.id === pedida)?.fila;
    const grupo = grupos.find(({ nombre, elemento }) => nombre === pedida || elemento.contains(documento ?? null));
    if (!grupo) return;
    campo.value = '';
    anio.value = '';
    elegir(grupo.nombre);
    const desplegable = documento?.closest('details');
    if (desplegable) desplegable.open = true;
    irA(documento ?? pagina, documento ? innerHeight / 3 : DEBAJO_DEL_NAVBAR);
  };

  botones.forEach((boton) => {
    const { categoria: suya } = boton.dataset;
    boton.querySelector('[data-total]').textContent = suya ? grupos.find(({ nombre }) => nombre === suya).filas.length : filas.length;
    boton.addEventListener('click', () => {
      elegir(suya);
      selector.cerrar();
      volver();
    });
  });
  [...new Set(filas.map((fila) => fila.anio))].sort().reverse().forEach((uno) => anio.add(new Option(uno, uno)));
  anio.addEventListener('change', () => {
    pintar();
    volver();
  });
  campo.addEventListener('input', pintar);
  buscar('limpiar').addEventListener('click', () => {
    campo.value = '';
    anio.value = '';
    elegir('');
    selector.enfocar();
    volver();
  });
  actas.forEach((detalle) => animarDespliegue(detalle, document.body));
  addEventListener('hashchange', leerDireccion);
  pintar();
  leerDireccion();
}
