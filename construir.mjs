// Arma dist/ a partir de src/. Con --dev, además sirve la web y la rehace al guardar.
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { existsSync, watch } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = dirname(fileURLToPath(import.meta.url));
const src = join(raiz, 'src');
const dist = join(raiz, 'dist');
const enDesarrollo = process.argv.includes('--dev');

// Reemplaza <!-- incluir: parciales/x.html --> por el contenido del parcial.
// Puede llevar datos: <!-- incluir: parciales/x.html {"titulo":"Hola"} --> pone Hola donde el parcial dice {{titulo}}
async function unirParciales(html, slug) {
  html = ponerListas(ponerDocumentos(html), slug);
  const marca = /^[ \t]*<!-- incluir: (\S+)(?: (\{.*\}))? -->/gm;
  const partes = await Promise.all(
    [...html.matchAll(marca)].map(async ([, ruta, datos]) => {
      const parcial = (await readFile(join(src, 'html', ruta), 'utf8')).trimEnd();
      const valores = JSON.parse(datos ?? '{}');
      return unirParciales(parcial.replace(/\{\{(\w+)\}\}/g, (_, nombre) => valores[nombre] ?? ''), slug);
    }),
  );
  return ponerEnlaces(html.replace(marca, () => partes.shift()));
}

// Las direcciones que pueden cambiar están en src/datos/enlaces.json: {{enlaces.proveedores}}
let enlaces = {};

function ponerEnlaces(html) {
  return html.replace(/\{\{enlaces\.(\w+)\}\}/g, (_, nombre) => {
    if (!(nombre in enlaces)) throw new Error(`Falta "${nombre}" en src/datos/enlaces.json`);
    return enlaces[nombre].replaceAll('&', '&amp;');
  });
}

// Las noticias, los proyectos y las convocatorias salen de src/datos/, en el orden en que se muestran
const listas = { noticias: [], proyectos: [], convocatorias: [] };
let categorias = []; // las de Documentos que tienen archivos

async function leerDatos() {
  enlaces = JSON.parse(await readFile(join(src, 'datos/enlaces.json'), 'utf8'));
  for (const nombre of ['noticias', 'proyectos']) {
    listas[nombre] = JSON.parse(await readFile(join(src, `datos/${nombre}.json`), 'utf8')).map((ficha) => {
      const [portada] = ficha.fotos;
      return {
        ...ficha,
        titulo: escribir(ficha.titulo),
        bajada: escribir(ficha.bajada ?? ''),
        portada: atributosFoto(ficha.carpeta, portada),
        portadaAlt: escribir(portada.alt),
      };
    });
  }
  const convocatorias = JSON.parse(await readFile(join(src, 'datos/convocatorias.json'), 'utf8'));
  listas.convocatorias = await Promise.all(convocatorias.map(prepararConvocatoria));
  const documentos = JSON.parse(await readFile(join(src, 'datos/documentos.json'), 'utf8'));
  categorias = await Promise.all(documentos.filter((categoria) => categoria.documentos.length).map(async (categoria) => ({
    ...categoria,
    documentos: await Promise.all(categoria.documentos.map((documento) => prepararDocumento(documento, `/assets/documentos/${categoria.carpeta}`))),
  })));
}

const claseDeEstado = { Abierta: 'abierta', 'En evaluación': 'evaluacion', Finalizada: 'finalizada' };

// Lo que está en "sinMostrar" (montos, postores, adjudicado…) no pasa de aquí: todavía no tiene diseño aprobado
async function prepararConvocatoria({ sinMostrar, ...ficha }) {
  const ruta = `/assets/documentos/convocatorias/${ficha.carpeta}`;
  const { flyerPropio, flyerRespaldo } = ficha;
  const documentos = await Promise.all(ficha.documentos.map((documento) => prepararDocumento(documento, ruta)));
  return {
    ...ficha,
    documentos,
    titulo: escribir(ficha.titulo),
    nombre: escribir(ficha.nombre),
    descripcion: escribir(ficha.descripcion),
    etiqueta: claseDeEstado[ficha.estado],
    cierre: ficha.cierre ? ` data-cierre="${ficha.cierre}"` : '',
    // Sin flyer propio va el de respaldo, con el código del proceso
    flyer: flyerPropio
      ? `<img src="${ruta}/${flyerPropio.archivo}" alt="" width="${flyerPropio.ancho}" height="${flyerPropio.alto}" loading="lazy">`
      : `<!-- incluir: parciales/flyer.html ${JSON.stringify({ ...flyerRespaldo, color: flyerRespaldo.color && ` flyer--${flyerRespaldo.color}` })} -->`,
  };
}

// Suma a un PDF su peso y cuántas páginas tiene en imagen, para el visor
async function prepararDocumento(documento, ruta) {
  const archivo = `${ruta}/${documento.archivo}`;
  const paginas = join(src, archivo.replace(/\.pdf$/, ''));
  return {
    ...documento,
    archivo,
    peso: pesoDe((await stat(join(src, archivo))).size),
    paginas: existsSync(paginas) ? (await readdir(paginas)).length : '',
  };
}

// 1058766 bytes son 1,1 MB
function pesoDe(bytes) {
  return bytes < 1e6 ? `${Math.round(bytes / 1000)}&nbsp;KB` : `${(bytes / 1e6).toFixed(1).replace('.', ',')}&nbsp;MB`;
}

// Prepara un texto para HTML. Las cifras como 21 800 o S/ 460 578 no se parten en dos líneas
function escribir(texto) {
  return texto
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
    .replace(/(\d) (?=\d{3}(?!\d)|%|m³|km)/g, '$1&nbsp;')
    .replaceAll('S/ ', 'S/&nbsp;');
}

// Cada foto tiene dos tamaños: 01.webp y 01-900.webp
function atributosFoto(carpeta, { archivo, ancho, alto }) {
  const ruta = `/assets/imagenes/proyectos/${carpeta}/${archivo}`;
  return `src="${ruta}.webp" srcset="${ruta}-900.webp 900w, ${ruta}.webp ${ancho}w" width="${ancho}" height="${alto}"`;
}

// <!-- noticias: parciales/x.html 1-3 --> incluye el parcial una vez por noticia, de la primera a la tercera.
// "4-" son todas desde la cuarta y "otras 3" las tres primeras sin contar la que se está viendo. Con "proyectos:" y "convocatorias:" es igual
function ponerListas(html, slug) {
  return html.replace(/^([ \t]*)<!-- (noticias|proyectos|convocatorias): (\S+) (?:(\d+)-(\d*)|otras (\d+))(?: (\{.*\}))? -->/gm, (_, margen, nombre, parcial, desde, hasta, otras, extra) => {
    const lista = otras
      ? listas[nombre].filter((ficha) => ficha.slug !== slug).slice(0, otras)
      : listas[nombre].slice(desde - 1, hasta || undefined);
    return lista.map((ficha) => {
      // Los parciales solo usan textos
      const textos = Object.fromEntries(Object.entries(ficha).filter(([, valor]) => typeof valor === 'string'));
      return `${margen}<!-- incluir: ${parcial} ${JSON.stringify({ ...textos, ...JSON.parse(extra ?? '{}') })} -->`;
    }).join('\n');
  });
}

// El cuerpo de una noticia. Si no tiene cifras, cita o más fotos, esa parte no aparece
function cuerpoDe({ carpeta, cuerpo, fotos, proyecto }) {
  const partes = [];
  let textos = [];
  const cerrarTextos = () => {
    if (textos.length) partes.push(`        <div class="noticia__parrafos">\n${textos.join('\n')}\n        </div>`);
    textos = [];
  };
  for (const { parrafo, subtitulo, lista, cifras, cita } of cuerpo) {
    if (parrafo) textos.push(`          <p>${escribir(parrafo)}</p>`);
    if (subtitulo) textos.push(`          <h2 class="noticia__subtitulo">${escribir(subtitulo)}</h2>`);
    if (lista) textos.push(`          <ul class="noticia__lista">\n${lista.map((punto) => `            <li>${escribir(punto)}</li>`).join('\n')}\n          </ul>`);
    if (cifras) {
      cerrarTextos();
      partes.push(`        <ul class="noticia__cifras">\n${cifras.map(([cifra, nombre]) => `          <li><strong>${escribir(cifra)}</strong> ${escribir(nombre)}</li>`).join('\n')}\n        </ul>`);
    }
    if (cita) {
      cerrarTextos();
      partes.push(`        <figure class="noticia__cita">\n          <blockquote>“${escribir(cita.texto)}”</blockquote>\n          <figcaption>${escribir(cita.autor)}</figcaption>\n        </figure>`);
    }
  }
  cerrarTextos();
  // "Ver el proyecto" aparece solo cuando exista la página de ese proyecto
  if (listas.proyectos.some(({ slug }) => slug === proyecto)) {
    partes.push(`        <a class="enlace-circulo enlace-circulo--oscuro" href="/proyectos/${proyecto}"><span class="enlace-circulo__texto">Ver el proyecto</span> <img src="/assets/iconos/flecha-circulo.svg" alt="" width="32" height="32"></a>`);
  }
  const galeria = fotos.slice(1);
  if (galeria.length) {
    partes.push(`        <section class="noticia__galeria" aria-labelledby="titulo-galeria">
          <h2 class="noticia__subtitulo" id="titulo-galeria">Galería</h2>
          <div class="galeria galeria--noticia" data-galeria="3">
${galeria.map((foto, i) => `  ${botonFoto(carpeta, foto, i, '(min-width: 1024px) 504px, 100vw')}`).join('\n')}
          </div>
        </section>`);
  }
  return partes.join('\n\n');
}

// Las piezas de la página de un proyecto. Lo que no está en sus datos, no aparece
function piezasDe(proyecto) {
  const { filtro, estado, estadoNota, cifras, ficha, objetivo, acciones, resultado, carpeta, fotos, video, testimonio, convocatoria } = proyecto;
  const enEjecucion = estado === 'En ejecución';
  const dato = ({ nombre, valor, nota, icono }, clases = '') => `              <div class="ficha-tecnica__dato${clases}">
                <dt>${escribir(nombre)} <img src="/assets/iconos/ficha-${icono}.svg" alt="" width="20" height="20"></dt>
                <dd class="ficha-tecnica__valor">${valor}</dd>${nota ? `\n                <dd class="ficha-tecnica__nota">${escribir(nota)}</dd>` : ''}
              </div>`;
  const datos = [
    dato({ nombre: 'Estado', valor: escribir(estado), nota: estadoNota, icono: enEjecucion ? 'en-ejecucion' : 'estado' }, ` ficha-tecnica__dato--estado${enEjecucion ? ' ficha-tecnica__dato--en-ejecucion' : ''}`),
    ...ficha.map((parte) => dato({ ...parte, valor: escribir(parte.valor) })),
  ];
  if (convocatoria) {
    datos.push(dato({ nombre: 'Convocatoria', valor: `<a href="/convocatorias/${convocatoria.slug}">${escribir(convocatoria.numero)}</a>`, icono: 'convocatoria' }, ' ficha-tecnica__dato--ancho'));
  }
  const galeria = fotos.slice(1);
  return {
    ...proyecto,
    filtro: escribir(filtro),
    objetivo: escribir(objetivo),
    etiquetaEstado: `<span class="etiqueta etiqueta--${enEjecucion ? 'en-ejecucion' : 'concluido'}"><img src="/assets/iconos/etiqueta-${enEjecucion ? 'en-ejecucion' : 'check'}.svg" alt="" width="12" height="12"> ${escribir(estado)}</span>`,
    cifras: cifras.map(([nombre, valor]) => `          <div><dt>${escribir(nombre)}${nombre === 'Ubicación' && valor !== 'Querocoto' ? ' · Querocoto' : ''}</dt><dd>${cifraDe(valor)}</dd></div>`).join('\n'),
    ficha: datos.join('\n'),
    accionesTitulo: escribir(acciones.titulo),
    acciones: acciones.puntos.map((punto) => `              <li>${escribir(punto)}</li>`).join('\n'),
    resultadoTitulo: escribir(resultado.titulo),
    resultado: escribir(resultado.texto),
    video: video ? `          <!-- incluir: parciales/video-proyecto.html ${JSON.stringify(video)} -->\n` : '',
    testimonio: testimonio ? `      <!-- incluir: parciales/testimonio.html ${JSON.stringify(testimonio)} -->\n\n` : '',
    galeria: galeria.length ? `      <section class="proyecto__galeria contenedor" aria-labelledby="titulo-galeria">
        <h2 class="noticia__subtitulo" id="titulo-galeria">Galería</h2>
        <div class="galeria galeria--proyecto" data-galeria>
${galeria.map((foto, i) => botonFoto(carpeta, foto, i, '(min-width: 1024px) 744px, 100vw')).join('\n')}
        </div>
      </section>

` : '',
  };
}

// Las piezas de la página de una convocatoria. "Ampliar flyer" sale solo si tiene uno propio
function piezasConvocatoria(convocatoria) {
  const { slug, carpeta, flyer, flyerPropio, documentos } = convocatoria;
  const imagen = flyerPropio && {
    ruta: `/assets/documentos/convocatorias/${carpeta}/${flyerPropio.archivo}`,
    nombre: `flyer-${slug}${extname(flyerPropio.archivo)}`,
    ancho: String(flyerPropio.ancho),
    alto: String(flyerPropio.alto),
  };
  return {
    ...convocatoria,
    tarjetaFlyer: imagen
      ? `          <!-- incluir: parciales/tarjeta-flyer.html ${JSON.stringify(imagen)} -->`
      : `          <div class="tarjeta-flyer">
            <div class="tarjeta-flyer__respaldo">
            ${flyer}
            </div>
          </div>`,
    visorFlyer: imagen ? `  <!-- incluir: parciales/visor-flyer.html ${JSON.stringify(imagen)} -->\n` : '',
    documentos: documentos.map((documento) => filaDocumento(documento)).join('\n'),
  };
}

// En la página Documentos cada fila lleva además lo que usan sus filtros
function filaDocumento({ nombre, archivo, peso, fecha, paginas }, { conFiltros = false, nivel = 3 } = {}) {
  const titulo = escribir(nombre);
  const datos = conFiltros ? ` id="${idDe(archivo)}" data-documento data-anio="${anioDe(fecha)}"` : '';
  return `            <li class="fila-documento"${datos}>
              <span class="fila-documento__icono"><img src="/assets/iconos/archivo.svg" alt="" width="14" height="16"> PDF</span>
              <h${nivel} class="fila-documento__nombre">${conFiltros ? `<span data-nombre>${titulo}</span>` : titulo}</h${nivel}>
              <div class="fila-documento__datos"><span class="fila-documento__peso">${peso}</span> <span class="fila-documento__fecha">${fecha}</span></div>
              <div class="fila-documento__acciones">
                <a class="fila-documento__boton" href="${archivo}" target="_blank" aria-label="Ver ${titulo}" data-ver-documento="${titulo}" data-paginas="${paginas}"><img src="/assets/iconos/ver.svg" alt="" width="16" height="16"></a>
                <a class="fila-documento__boton fila-documento__boton--descargar" href="${archivo}" download aria-label="Descargar ${titulo}"><img src="/assets/iconos/descargar.svg" alt="" width="16" height="16"></a>
              </div>
            </li>`;
}

const idDe = (archivo) => archivo.split('/').pop().replace('.pdf', '');
const anioDe = (fecha) => fecha.slice(-4);
const contar = (total, nombre) => `${total} ${nombre}${total === 1 ? '' : 's'}`;

// <!-- documentos: menu -->, "categorias" y "grupos" ponen esa pieza de cada categoría que tenga documentos
const piezasDocumentos = {
  menu: ({ slug, nombre, corto }) => `<li><a href="/documentos#${slug}">${corto ?? nombre}</a></li>`,

  categorias: ({ slug, nombre }) => `            <button class="categoria" type="button" data-categoria="${slug}" aria-pressed="false">
              <span class="categoria__icono categoria__icono--${slug}"><img src="/assets/iconos/categoria-${slug}.svg" alt="" width="22" height="22"></span>
              <span class="categoria__nombre">${nombre}</span>
              <span class="categoria__cuenta" data-total></span>
            </button>`,

  grupos: ({ slug, nombre, porAnio, documentos }) => {
    const unidad = porAnio ? 'acta' : 'documento';
    const lista = (suyos, nivel) => `            <ul>\n${suyos.map((documento) => filaDocumento(documento, { conFiltros: true, nivel })).join('\n')}\n            </ul>`;
    const anios = [...new Set(documentos.map(({ fecha }) => anioDe(fecha)))];
    const cuerpo = porAnio
      ? anios.map((anio, i) => {
        const suyos = documentos.filter(({ fecha }) => anioDe(fecha) === anio);
        return `            <details class="documentos__anio" data-anio-actas${i ? '' : ' open'}>
              <summary>
                <h3>${anio}</h3>
                <span data-cuenta="${unidad}">${contar(suyos.length, unidad)}</span>
                <span class="documentos__flecha"></span>
              </summary>
${lista(suyos, 4)}
            </details>`;
      }).join('\n')
      : `            <div class="documentos__cabecera" aria-hidden="true"><span>Nombre</span> <span>Fecha</span></div>\n${lista(documentos, 3)}`;
    return `          <section class="documentos__grupo" id="${slug}" aria-labelledby="titulo-${slug}" data-grupo="${slug}">
            <div class="documentos__titulo">
              <h2 id="titulo-${slug}">${nombre}</h2>
              <p data-cuenta="${unidad}">${contar(documentos.length, unidad)}</p>
            </div>
${cuerpo}
          </section>`;
  },
};

function ponerDocumentos(html) {
  return html.replace(/^([ \t]*)<!-- documentos: (\w+) -->/gm, (_, margen, pieza) =>
    categorias.map((categoria) => (pieza === 'menu' ? margen : '') + piezasDocumentos[pieza](categoria)).join('\n'));
}

// En el listado de convocatorias, un estado sin ninguna no tiene filtro. Sin abiertas tampoco hay "Cierre más próximo"
function quitarFiltrosVacios(html) {
  const vacios = Object.keys(claseDeEstado).filter((estado) => !listas.convocatorias.some((ficha) => ficha.estado === estado));
  const marcas = vacios.map((estado) => `data-filtro="${estado}"`);
  if (vacios.includes('Abierta')) marcas.push('<option value="cierre">', 'data-opcion-orden="cierre"');
  return html.split('\n').filter((linea) => !marcas.some((marca) => linea.includes(marca))).join('\n');
}

// "S/" va en oliva. En móvil, "188 productores" se queda en el número
function cifraDe(valor) {
  return escribir(valor)
    .replace('S/', '<span>S/</span>')
    .replace(/^(\d+) ([^(]+?)( \(.*\))?$/, '$1<span class="proyecto__unidad"> $2</span>$3');
}

function botonFoto(carpeta, foto, i, sizes) {
  return `          <button class="foto foto--zoom" type="button" aria-label="Ampliar foto ${i + 1}: ${escribir(foto.alt)}"><img ${atributosFoto(carpeta, foto)} alt="${escribir(foto.alt)}" sizes="${sizes}" loading="lazy"></button>`;
}

// Minutos de lectura, a 200 palabras por minuto
function minutosDe({ cuerpo }) {
  const palabras = cuerpo.flatMap(({ parrafo, lista }) => parrafo ?? lista ?? []).join(' ').split(/\s+/).length;
  return Math.ceil(palabras / 200);
}

// Reemplaza cada @import por el contenido de su archivo
async function unirCss(archivo) {
  const css = await readFile(archivo, 'utf8');
  const marca = /^@import '(.+)';$/gm;
  const partes = await Promise.all(
    [...css.matchAll(marca)].map(([, ruta]) => unirCss(resolve(dirname(archivo), ruta))),
  );
  return css.replace(marca, () => partes.shift());
}

// Marca en los menús el enlace a la página que se está viendo. En una interna marca su sección
function marcarActual(html, ruta, valor = 'page') {
  return html.replace(/<li(?: class="submenu")?>\s*<a( class="[^"]*")? href="([^"]+)"/g, (enlace, _, destino) =>
    (destino === ruta ? `${enlace} aria-current="${valor}"` : enlace));
}

// Dirección final de la web. La usan Google y las tarjetas que salen al compartir un enlace
const sitio = 'https://afslg.org'; // PENDIENTE: confirmar el dominio

// Suma a cada página el ícono, su dirección y los datos para compartir, que salen de su título y su descripción.
// Las plantillas y la 404 no deben aparecer en Google
function agregarMeta(html, ruta, publica = true) {
  const titulo = html.match(/<title>([^<]*)<\/title>/)[1];
  const descripcion = html.match(/<meta name="description" content="([^"]*)">/)?.[1];
  const lineas = [
    '<link rel="icon" href="/assets/logos/icono-48.png" type="image/png" sizes="48x48">',
    '<link rel="apple-touch-icon" href="/assets/logos/icono-180.png">',
  ];
  if (publica) {
    lineas.push(
      `<link rel="canonical" href="${sitio}${ruta}">`,
      '<meta property="og:type" content="website">',
      '<meta property="og:locale" content="es_PE">',
      '<meta property="og:site_name" content="Asociación Fondo Social La Granja">',
      `<meta property="og:title" content="${titulo}">`,
      `<meta property="og:description" content="${descripcion}">`,
      `<meta property="og:url" content="${sitio}${ruta}">`,
      `<meta property="og:image" content="${sitio}/assets/imagenes/compartir.jpg">`,
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      '<meta name="twitter:card" content="summary_large_image">',
    );
  } else if (!html.includes('name="robots"')) {
    lineas.push('<meta name="robots" content="noindex">');
  }
  return html.replace('</head>', () => `${lineas.map((linea) => `  ${linea}\n`).join('')}</head>`);
}

// Pide todos los módulos de una vez. Si no, el navegador los descubre de a pocos y las animaciones tardan en empezar
async function agregarModulos(html) {
  const archivos = await readdir(join(src, 'js'), { recursive: true });
  const modulos = archivos.map((nombre) => nombre.replaceAll('\\', '/')).filter((nombre) => /\/.*\.m?js$/.test(nombre)).sort();
  const lineas = modulos.map((modulo) => `  <link rel="modulepreload" href="/js/${modulo}">\n`);
  return html.replace('</head>', () => `${lineas.join('')}</head>`);
}

async function construir() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(join(dist, 'css'), { recursive: true });
  await leerDatos();

  const paginas = (await readdir(join(src, 'html'))).filter((n) => n.endsWith('.html'));
  for (const pagina of paginas) {
    const ruta = pagina === 'index.html' ? '/' : `/${pagina.replace('.html', '')}`;
    let html = marcarActual(await unirParciales(await readFile(join(src, 'html', pagina), 'utf8')), ruta);
    if (ruta === '/convocatorias') html = quitarFiltrosVacios(html);
    // /nosotros se publica como nosotros/index.html
    const suelta = pagina === 'index.html' || pagina === '404.html';
    const destino = join(dist, suelta ? pagina : pagina.replace('.html', '/index.html'));
    await mkdir(dirname(destino), { recursive: true });
    await writeFile(destino, await agregarModulos(agregarMeta(html, ruta, pagina !== '404.html')));
    if (!enDesarrollo && html.includes('data-destino=""')) {
      console.warn(`Aviso: el formulario de ${pagina} está en modo de prueba y no envía nada. Ver docs/05-ANTES-DE-PUBLICAR.md`);
    }
  }

  // Una página por noticia, por proyecto y por convocatoria
  const piezas = {
    noticias: (noticia) => ({ ...noticia, lugar: escribir(noticia.lugar), minutos: minutosDe(noticia), cuerpo: cuerpoDe(noticia) }),
    proyectos: piezasDe,
    convocatorias: piezasConvocatoria,
  };
  const plantillaDe = { noticias: 'noticia.html', proyectos: 'proyecto.html', convocatorias: 'convocatoria.html' };
  const internas = [];
  for (const [seccion, fichas] of Object.entries(listas)) {
    const plantilla = await readFile(join(src, 'html/plantillas', plantillaDe[seccion]), 'utf8');
    for (const ficha of fichas) {
      const ruta = `/${seccion}/${ficha.slug}`;
      const datos = piezas[seccion](ficha);
      const html = await unirParciales(plantilla.replace(/\{\{(\w+)\}\}/g, (_, nombre) => datos[nombre]), ficha.slug);
      await mkdir(join(dist, ruta), { recursive: true });
      await writeFile(join(dist, ruta, 'index.html'), await agregarModulos(agregarMeta(marcarActual(html, `/${seccion}`, 'true'), ruta)));
      internas.push(ruta);
    }
  }

  // Las plantillas solo se ven en desarrollo, dentro de su sección: /noticias/plantilla-comunicado
  const plantillas = !enDesarrollo ? [] : [
    ['comunicado.html', '/noticias', 'plantilla-comunicado'],
  ];
  for (const [plantilla, seccion, nombre] of plantillas) {
    const html = await unirParciales(await readFile(join(src, 'html/plantillas', plantilla), 'utf8'));
    const destino = join(dist, seccion, nombre, 'index.html');
    await mkdir(dirname(destino), { recursive: true });
    await writeFile(destino, await agregarModulos(agregarMeta(marcarActual(html, seccion, 'true'), '', false)));
  }

  const rutas = paginas.filter((n) => n !== '404.html').map((n) => (n === 'index.html' ? '/' : `/${n.replace('.html', '')}`))
    .concat(internas);
  await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rutas.map((ruta) => `  <url><loc>${sitio}${ruta}</loc></url>`).join('\n')}
</urlset>
`);
  await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${sitio}/sitemap.xml\n`);

  await writeFile(join(dist, 'css/main.css'), await unirCss(join(src, 'css/main.css')));
  for (const carpeta of ['js', 'assets']) {
    if (existsSync(join(src, carpeta))) {
      await cp(join(src, carpeta), join(dist, carpeta), { recursive: true });
    }
  }
  if (!enDesarrollo) await rm(join(dist, 'assets/documentos/plantilla-comunicado'), { recursive: true, force: true });

  // El buscador también encuentra los documentos, las convocatorias, los proyectos y las noticias
  const indice = join(dist, 'js/datos/indice-busqueda.js');
  const lineas = {
    noticias: ({ titulo, fechaVisible, lugar }) => ({ titulo, detalle: fechaVisible, claves: lugar }),
    proyectos: ({ titulo, tarjeta, filtro }) => ({ titulo, detalle: tarjeta, claves: filtro }),
    convocatorias: ({ titulo, estado, fechaVisible, nombre }) => ({ titulo, detalle: `${estado} · ${fechaVisible}`, claves: nombre }),
  };
  let codigo = await readFile(indice, 'utf8');
  for (const [tipo, linea] of Object.entries(lineas)) {
    const fichas = JSON.parse(await readFile(join(src, `datos/${tipo}.json`), 'utf8'))
      .map((ficha) => `${JSON.stringify({ tipo, enlace: `/${tipo}/${ficha.slug}`, ...linea(ficha) })},`);
    codigo = codigo.replace(`/* ${tipo} */`, () => fichas.join('\n  '));
  }
  const fichasDe = {
    documentos: categorias.flatMap(({ nombre, documentos }) => documentos.map((documento) => (
      { tipo: 'documentos', titulo: documento.nombre, detalle: `${nombre} · ${documento.fecha}`, enlace: `/documentos#${idDe(documento.archivo)}` }))),
    'secciones de documentos': categorias.map(({ slug, nombre, corto, claves }) => (
      { tipo: 'paginas', titulo: `Documentos › ${corto ?? nombre}`, detalle: 'Sección', enlace: `/documentos#${slug}`, claves })),
  };
  for (const [marca, fichas] of Object.entries(fichasDe)) {
    codigo = codigo.replace(`/* ${marca} */`, () => fichas.map((ficha) => `${JSON.stringify(ficha)},`).join('\n  '));
  }
  await writeFile(indice, codigo);
  console.log(`dist/ listo: ${paginas.length + internas.length + plantillas.length} página(s)`);
}

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function servir(puerto) {
  const abiertas = new Set();
  const recarga = "<script>new EventSource('/__recarga').onmessage = () => location.reload();</script>";

  createServer(async (pedido, respuesta) => {
    const { pathname } = new URL(pedido.url, 'http://localhost');
    if (pathname === '/__recarga') {
      respuesta.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
      respuesta.write('\n');
      abiertas.add(respuesta);
      pedido.on('close', () => abiertas.delete(respuesta));
      return;
    }
    let archivo;
    try {
      archivo = normalize(join(dist, decodeURIComponent(pathname)));
    } catch {
      archivo = '';
    }
    if (archivo && !extname(archivo)) archivo = join(archivo, 'index.html');
    const existe = archivo.startsWith(dist) && existsSync(archivo);
    if (!existe) archivo = join(dist, '404.html');
    try {
      let contenido = await readFile(archivo);
      if (extname(archivo) === '.html') contenido = contenido + recarga;
      respuesta.writeHead(existe ? 200 : 404, {
        'Content-Type': tipos[extname(archivo)] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      respuesta.end(contenido);
    } catch {
      respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      respuesta.end('Página no encontrada');
    }
  }).listen(puerto, () => console.log(`http://localhost:${puerto}`));

  let espera;
  watch(src, { recursive: true }, () => {
    clearTimeout(espera);
    espera = setTimeout(async () => {
      try {
        await construir();
        for (const respuesta of abiertas) respuesta.write('data: ya\n\n');
      } catch (error) {
        console.error(error.message);
      }
    }, 80);
  });
}

await construir();
if (enDesarrollo) servir(5173);
