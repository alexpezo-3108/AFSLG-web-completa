// Buscador: filtra el índice mientras se escribe. Sin JavaScript, el botón de la lupa no aparece
import { indice } from '../datos/indice-busqueda.js';
import { crearPanel } from './panel.js';
import { simplificar } from './simplificar.js';

const MINIMO = 2; // letras para empezar a buscar
const POR_GRUPO = 3; // resultados por grupo antes de pedir todos

// En laptop cada lista es una columna. En móvil el orden lo da el CSS
const COLUMNAS = [
  { documentos: 'Documentos', paginas: 'Páginas' },
  { convocatorias: 'Convocatorias', proyectos: 'Proyectos', noticias: 'Noticias' },
];

const fichas = indice.map((ficha) => ({ ...ficha, texto: ` ${simplificar(`${ficha.titulo} ${ficha.claves ?? ''}`)}` }));

// Cada palabra escrita debe ser el inicio de alguna palabra de la ficha
const buscar = (frase) => {
  const palabras = simplificar(frase).split(' ').filter(Boolean);
  if (!palabras.length) return [];
  return fichas.filter(({ texto }) => palabras.every((palabra) => texto.includes(` ${palabra}`)));
};

export function iniciarBuscador() {
  const buscador = document.querySelector('[data-buscador]');
  if (!buscador) return;
  const pieza = (nombre) => buscador.querySelector(`[data-${nombre}]`);
  const formulario = pieza('buscador-formulario');
  const campo = formulario.elements.busqueda;
  const contenido = pieza('buscador-contenido');
  const resultados = pieza('buscador-resultados');
  const pie = pieza('buscador-pie');
  const vacio = pieza('buscador-vacio');
  const aviso = pieza('buscador-aviso');
  const [plantillaGrupo, plantillaResultado] = ['plantilla-grupo', 'plantilla-resultado'].map((n) => pieza(n).content.firstElementChild);

  const crearResultado = ({ tipo, titulo, detalle, enlace }) => {
    const resultado = plantillaResultado.cloneNode(true);
    resultado.querySelector('a').href = enlace;
    resultado.querySelector('.resultado__icono').classList.add(`resultado__icono--${tipo}`);
    resultado.querySelector('.resultado__titulo').textContent = titulo;
    resultado.querySelector('.resultado__detalle').textContent = detalle;
    return resultado;
  };

  const crearGrupo = (tipo, nombre, lista, limite) => {
    const grupo = plantillaGrupo.cloneNode(true);
    grupo.classList.add(`buscador__grupo--${tipo}`);
    grupo.querySelector('h2').textContent = `${nombre} · ${lista.length}`;
    grupo.querySelector('ul').append(...lista.slice(0, limite).map(crearResultado));
    return grupo;
  };

  const mostrar = (limite = POR_GRUPO) => {
    const frase = campo.value.trim();
    const activo = simplificar(frase).length >= MINIMO;
    const encontrados = activo ? buscar(frase) : [];
    const cuenta = `${encontrados.length} ${encontrados.length === 1 ? 'resultado' : 'resultados'} para “${frase}”`;

    buscador.classList.toggle('con-busqueda', activo);
    contenido.hidden = !activo;
    contenido.scrollTop = 0;
    vacio.hidden = encontrados.length > 0;
    pieza('buscador-frase').textContent = frase;

    resultados.replaceChildren(...COLUMNAS.flatMap((grupos) => {
      const llenos = Object.entries(grupos)
        .map(([tipo, nombre]) => [tipo, nombre, encontrados.filter((ficha) => ficha.tipo === tipo)])
        .filter(([, , lista]) => lista.length);
      if (!llenos.length) return [];
      const columna = document.createElement('div');
      columna.className = 'buscador__columna';
      columna.append(...llenos.map((grupo) => crearGrupo(...grupo, limite)));
      return columna;
    }));

    pie.hidden = resultados.querySelectorAll('li').length === encontrados.length;
    pieza('buscador-todos-texto').textContent = `Ver los ${cuenta}`;
    if (!activo) aviso.textContent = '';
    else aviso.textContent = encontrados.length ? cuenta : `No encontramos resultados para “${frase}”`;
  };

  const verTodos = () => mostrar(Infinity);

  const { abrir, cerrar } = crearPanel(buscador, {
    alCerrar: () => {
      campo.value = '';
      mostrar();
    },
  });

  document.querySelectorAll('[data-abrir-buscador]').forEach((boton) => boton.addEventListener('click', () => {
    abrir();
    campo.focus({ preventScroll: true });
  }));
  campo.addEventListener('input', () => mostrar());
  // Enter se atiende aquí y no en el envío del formulario, que no llega dentro de un marco restringido como la vista previa
  campo.addEventListener('keydown', (evento) => {
    if (evento.isComposing) return;
    if (evento.key === 'Escape') {
      evento.preventDefault(); // sin esto, Chrome borra el texto en vez de cerrar
      cerrar();
    } else if (evento.key === 'Enter') {
      evento.preventDefault();
      verTodos();
      if (matchMedia('(hover: none)').matches) campo.blur(); // guarda el teclado del celular
    }
  });
  formulario.addEventListener('submit', (evento) => evento.preventDefault());
  pieza('buscador-todos').addEventListener('click', () => {
    verTodos();
    resultados.querySelector('a').focus({ preventScroll: true }); // el botón desaparece: el foco pasa a la lista
  });
  pieza('buscador-limpiar').addEventListener('click', () => {
    campo.value = '';
    mostrar();
    campo.focus();
  });
  resultados.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) cerrar(); // por si el enlace es de la misma página
  });
}
