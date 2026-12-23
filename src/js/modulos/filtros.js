// Filtros, orden y páginas de un listado. Todo sale de las tarjetas que hay en la página
import { irA } from '../motion/scroll-suave.js';
import { crearPaginacion } from './paginacion.js';
import { crearPanel } from './panel.js';

const ESTADOS = ['Abierta', 'En evaluación', 'Finalizada'];

const tituloDe = (tarjeta) => tarjeta.querySelector('h3').textContent.trim();
// data-cierre="2026-12-31" es el último día para presentarse. Las cerradas y las que no lo tienen van al final
const hoy = new Date().toLocaleDateString('sv');
const cierreDe = ({ dataset }) => (dataset.cierre >= hoy ? dataset.cierre : '9999');
const estadoDe = ({ dataset }) => ESTADOS.indexOf(dataset.publicacion);
// En la página van de la más reciente a la más antigua. Las convocatorias abiertas salen primero
const ORDENES = {
  recientes: (tarjetas) => [...tarjetas].sort((a, b) => estadoDe(a) - estadoDe(b)),
  cierre: (tarjetas) => [...tarjetas].sort((a, b) => cierreDe(a).localeCompare(cierreDe(b))),
  antiguas: (tarjetas) => [...tarjetas].reverse(),
  alfabetico: (tarjetas) => [...tarjetas].sort((a, b) => tituloDe(a).localeCompare(tituloDe(b), 'es', { numeric: true })),
};

// Las tarjetas nuevas suben a su lugar una tras otra
function entrar(tarjetas) {
  if (!document.documentElement.classList.contains('con-movimiento')) return;
  tarjetas.forEach((tarjeta, i) => {
    tarjeta.animate({ transform: ['translateY(56px)', 'none'] }, {
      duration: 900, delay: (i % 3) * 80, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards',
    });
  });
}

export function iniciarFiltros() {
  const listado = document.querySelector('[data-listado]');
  if (!listado) return;
  const POR_PAGINA = Number(listado.dataset.porPagina) || 6;
  const buscar = (nombre) => listado.querySelector(`[data-${nombre}]`);
  const todos = (nombre) => [...listado.querySelectorAll(`[data-${nombre}]`)];
  const slider = buscar('slider') ?? buscar('ultimo');
  const seccion = buscar('publicaciones');
  const grilla = buscar('grilla');
  const orden = buscar('orden');
  const tarjetas = [...grilla.querySelectorAll('[data-publicacion]')];
  const deTipo = (tipo) => tarjetas.filter((tarjeta) => !tipo || tarjeta.dataset.publicacion === tipo);
  // Sin filtro, las destacadas se ven en el slider. Con filtro, el slider se va y salen en la grilla con las demás
  const deLaGrilla = () => deTipo(tipo).filter((tarjeta) => tipo || !tarjeta.matches('[data-destacada]'));
  let tipo = '';
  let pagina = 1;
  const cuentaVisible = buscar('cuenta');
  const variosEstados = new Set(tarjetas.map(estadoDe)).size > 1;
  const contar = (total) => {
    const nombre = tipo === 'Comunicado' ? 'comunicado' : listado.dataset.listado;
    return `${total} ${nombre}${total === 1 ? '' : 's'}`;
  };

  const pintarGrilla = () => {
    const lista = ORDENES[orden.value](deLaGrilla());
    const visibles = lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
    grilla.append(...lista);
    tarjetas.forEach((tarjeta) => { tarjeta.hidden = !visibles.includes(tarjeta); });
    seccion.hidden = !lista.length;
    pintarPaginas(pagina, Math.ceil(lista.length / POR_PAGINA));
    if (cuentaVisible) {
      const nota = !tipo && variosEstados && orden.value === 'recientes' ? ' · Abiertas primero' : '';
      const parte = visibles.length < lista.length ? `${visibles.length} de ` : '';
      cuentaVisible.textContent = `Mostrando ${parte}${contar(lista.length)}${nota}`;
    }
    return visibles;
  };

  const pintarPaginas = crearPaginacion(buscar('paginacion'), (nueva) => {
    pagina = nueva;
    entrar(pintarGrilla());
    irA(seccion);
    buscar('paginacion').querySelector('[aria-current]').focus({ preventScroll: true });
  });

  const pintar = () => {
    pagina = 1;
    const visibles = pintarGrilla();
    if (slider) {
      slider.hidden = Boolean(tipo) || !slider.querySelector('[data-publicacion]');
      seccion.classList.toggle('es-filtrada', Boolean(tipo));
      seccion.querySelector('h2').hidden = Boolean(tipo);
    }

    const total = deTipo(tipo).length;
    const cuenta = contar(total);
    buscar('vacio').hidden = total > 0;
    buscar('ver-resultados').textContent = `Ver ${cuenta}`;
    todos('filtro').forEach((boton) => boton.setAttribute('aria-pressed', boton.dataset.filtro === tipo));
    todos('opcion-orden').forEach((boton) => boton.setAttribute('aria-pressed', boton.dataset.opcionOrden === orden.value));
    return { visibles, cuenta };
  };

  const cambiar = () => {
    const { visibles, cuenta } = pintar();
    entrar(visibles);
    buscar('estado').textContent = cuenta;
  };

  todos('filtro').forEach((boton) => boton.addEventListener('click', () => {
    tipo = boton.dataset.filtro;
    cambiar();
  }));
  todos('opcion-orden').forEach((boton) => boton.addEventListener('click', () => {
    orden.value = boton.dataset.opcionOrden;
    cambiar();
  }));
  orden.addEventListener('change', cambiar);
  todos('limpiar-filtros').forEach((boton) => boton.addEventListener('click', () => {
    tipo = '';
    orden.value = 'recientes';
    cambiar();
  }));

  const panel = buscar('panel-filtros');
  const { abrir } = crearPanel(panel);
  buscar('abrir-filtros').addEventListener('click', abrir);
  matchMedia('(min-width: 1024px)').addEventListener('change', ({ matches }) => {
    if (matches && panel.open) panel.close();
  });
  pintar();
}
