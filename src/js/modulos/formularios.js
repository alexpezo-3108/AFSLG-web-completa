// Formularios de Contacto y Buzón: revisa los campos, envía y muestra la confirmación en el mismo lugar.
// data-destino es la dirección que recibe los datos (FormData). Sale de src/datos/enlaces.json.
// Responde { "enviado": true, "codigo": "CON-2026-0148" }. El código es opcional
import { lanzarConfeti } from '../motion/confeti.js';
import { irA } from '../motion/scroll-suave.js';

const PESO_MAXIMO = 10 * 1024 * 1024;
// Lo que no va en cada campo, según su data-solo. Se quita mientras se escribe o se pega
const LIMPIAR = {
  letras: (texto) => texto.replace(/[^\p{L}\p{M} '’-]/gu, ''),
  lugar: (texto) => texto.replace(/[^\p{L}\p{M}\d .,°º'’-]/gu, ''),
  correo: (texto) => texto.replace(/[^\p{L}\p{M}\w.%+@-]/gu, ''),
  // Un celular pegado con +51 queda en sus 9 dígitos
  celular: (texto) => texto.replace(/\D/g, '').replace(/^(?:00)?51(?=9\d{8})/, '').slice(0, 9),
};
const CELULAR = /^9\d{8}$/;
const CORREO = /^[\w%+-]+(\.[\w%+-]+)*@([a-z\d]([a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i;
// Cómo empieza cada tipo de archivo por dentro: el nombre se puede cambiar, esto no
const INICIOS = { 'image/jpeg': [0xFF, 0xD8, 0xFF], 'image/png': [0x89, 0x50, 0x4E, 0x47], 'application/pdf': [0x25, 0x50, 0x44, 0x46] };
const TIPOS = { 'image/jpeg': 'JPG', 'image/png': 'PNG', 'application/pdf': 'PDF' };
const ESPERA_DE_PRUEBA = 900;
const ESPERA_CONFETI = 350; // cuando el dibujo ya saltó

function revisarArchivo(archivo) {
  if (!archivo) return '';
  if (!TIPOS[archivo.type]) return 'Solo JPG, PNG o PDF.';
  return archivo.size > PESO_MAXIMO ? 'Máximo 10 MB.' : '';
}

async function esAutentico(archivo) {
  const bytes = new Uint8Array(await archivo.slice(0, 4).arrayBuffer());
  return INICIOS[archivo.type].every((byte, i) => byte === bytes[i]);
}

// El mensaje de error de un control, o vacío si está bien
function revisar(control) {
  if (control.type === 'file') return revisarArchivo(control.files[0]);
  const { valueMissing, typeMismatch } = control.validity;
  const enBlanco = control.required && control.matches('input, textarea') && !control.value.trim();
  if (valueMissing || enBlanco) return control.dataset.error ?? 'Campo obligatorio.';
  if (typeMismatch || (control.type === 'email' && control.value && !CORREO.test(control.value))) return 'Revisa tu correo.';
  if (control.type === 'tel' && !CELULAR.test(control.value)) return 'Revisa tu celular.';
  if (control.dataset.solo === 'letras' && control.value.match(/\p{L}/gu).length < 2) return 'Revisa tu nombre.';
  return '';
}

function mostrarError(control, mensaje) {
  const campo = control.closest('.campo');
  const id = `error-${control.name}`;
  let aviso = document.getElementById(id);
  campo.classList.toggle('con-error', Boolean(mensaje));
  if (mensaje) control.setAttribute('aria-invalid', 'true');
  else control.removeAttribute('aria-invalid');
  if (mensaje && !aviso) {
    aviso = document.createElement('p');
    aviso.id = id;
    aviso.className = 'campo__error';
    campo.append(aviso);
  }
  if (aviso) aviso.textContent = mensaje;
  const otros = (control.getAttribute('aria-describedby') ?? '').split(' ').filter((parte) => parte && parte !== id);
  const describen = mensaje ? [...otros, id] : otros;
  if (describen.length) control.setAttribute('aria-describedby', describen.join(' '));
  else control.removeAttribute('aria-describedby');
}

// Quita lo que no corresponde sin mover el cursor de su sitio
function iniciarLimpieza(control) {
  const limpiar = LIMPIAR[control.dataset.solo];
  const alEscribir = ({ isComposing }) => {
    if (isComposing) return; // a medio escribir una tilde
    const limpio = limpiar(control.value);
    if (limpio === control.value) return;
    // Un campo de correo no deja leer ni mover el cursor
    const cursor = control.type === 'email' ? null : limpiar(control.value.slice(0, control.selectionStart)).length;
    control.value = limpio;
    if (cursor !== null) control.setSelectionRange(cursor, cursor);
  };
  control.addEventListener('input', alEscribir);
  control.addEventListener('compositionend', () => alEscribir({ isComposing: false }));
}

// Zona para adjuntar: nombre y peso del archivo elegido, y quitarlo
function iniciarCarga(zona) {
  const control = zona.querySelector('input');
  const texto = zona.querySelector('[data-carga-texto]');
  const detalle = zona.querySelector('[data-carga-detalle]');
  const quitar = zona.querySelector('[data-carga-quitar]');
  const vacio = { texto: texto.innerHTML, detalle: detalle.textContent };

  const pintar = async () => {
    const archivo = control.files[0];
    let error = revisarArchivo(archivo);
    if (archivo && !error && !await esAutentico(archivo).catch(() => false)) error = 'Solo JPG, PNG o PDF.';
    if (archivo !== control.files[0]) return; // mientras se leía se eligió otro
    if (error) control.value = ''; // un archivo que no sirve no se queda elegido
    const elegido = Boolean(archivo) && !error;
    zona.classList.toggle('con-archivo', elegido);
    quitar.hidden = !elegido;
    if (elegido) {
      const peso = Math.max(archivo.size / 1024 / 1024, .1).toLocaleString('es', { maximumFractionDigits: 1 });
      texto.textContent = archivo.name;
      detalle.textContent = `${TIPOS[archivo.type]} · ${peso} MB · `;
    } else {
      texto.innerHTML = vacio.texto;
      detalle.textContent = vacio.detalle;
    }
    mostrarError(control, error);
  };

  const alSoltar = (encima) => () => {
    zona.classList.toggle('esta-encima', encima);
    if (zona.classList.contains('con-archivo')) return;
    if (encima) texto.textContent = 'Suelta tu archivo aquí';
    else texto.innerHTML = vacio.texto;
  };
  control.addEventListener('dragenter', alSoltar(true));
  control.addEventListener('dragleave', alSoltar(false));
  control.addEventListener('drop', alSoltar(false));
  control.addEventListener('change', pintar);
  quitar.addEventListener('click', () => {
    control.value = '';
    pintar();
    control.focus();
  });
  control.form.addEventListener('reset', () => setTimeout(pintar));
}

// Un mensaje largo se recorre con la rueda solo si se está escribiendo en él y le queda texto por mostrar.
// En cualquier otro caso la rueda mueve la página con el scroll suave (Lenis deja en paz lo que lleva data-lenis-prevent)
function cuidarScroll(texto) {
  texto.addEventListener('wheel', ({ deltaY }) => {
    const queda = deltaY > 0 ? texto.scrollHeight - texto.clientHeight - texto.scrollTop : texto.scrollTop;
    texto.toggleAttribute('data-lenis-prevent', texto === document.activeElement && queda > 1);
  }, { passive: true });
}

async function enviar({ destino, prueba }, datos) {
  if (!destino) {
    if (!prueba) throw new Error('Falta data-destino en el formulario');
    await new Promise((seguir) => { setTimeout(seguir, ESPERA_DE_PRUEBA); });
    return prueba;
  }
  const respuesta = await fetch(destino, { method: 'POST', body: datos, headers: { Accept: 'application/json' } });
  if (!respuesta.ok) throw new Error(`El formulario respondió ${respuesta.status}`);
  // Un servidor con fallas puede responder 200 con una página de error: solo se confirma si dice que lo envió
  const { enviado, codigo } = await respuesta.json();
  if (enviado !== true) throw new Error('El formulario no confirmó el envío');
  return codigo;
}

function iniciarFormulario(seccion) {
  const formulario = seccion.querySelector('form');
  const boton = formulario.querySelector('[data-enviar]');
  const textoBoton = formulario.querySelector('[data-enviar-texto]');
  const aviso = formulario.querySelector('[data-aviso]');
  const plantilla = seccion.querySelector('[data-enviado]');
  const textoInicial = textoBoton.textContent;
  if (seccion.dataset.destino) formulario.querySelector('[data-captcha-ejemplo]')?.remove(); // solo se ve en modo de prueba
  formulario.noValidate = true; // los mensajes son los del sitio, no los del navegador

  // Cada control visible una vez. De las opciones con el mismo nombre basta la primera
  const controles = [...formulario.elements].filter((control, i, todos) =>
    control.name && control.closest('.campo') && todos.findIndex(({ name }) => name === control.name) === i);

  const esperar = (espera) => {
    boton.classList.toggle('esta-enviando', espera);
    boton.setAttribute('aria-disabled', espera);
    textoBoton.textContent = espera ? 'Enviando…' : textoInicial;
  };

  const confirmar = (datos, codigo) => {
    const confirmacion = plantilla.content.cloneNode(true).firstElementChild;
    const elegida = formulario.querySelector('[name="tipo"]:checked')?.closest('label').querySelector('strong');
    const numero = confirmacion.querySelector('[data-codigo]');
    confirmacion.querySelector('[data-nombre]').textContent = datos.get('nombres').trim().split(/\s+/)[0];
    confirmacion.querySelectorAll('[data-tipo]').forEach((pieza) => { pieza.textContent = elegida.textContent.toLowerCase(); });
    if (codigo) numero.querySelector('strong').textContent = codigo;
    else numero.remove();
    confirmacion.querySelector('[data-otro]').addEventListener('click', () => {
      confirmacion.remove();
      formulario.hidden = false;
      irA(seccion, 100);
      controles[0].focus({ preventScroll: true });
    });
    formulario.hidden = true;
    formulario.reset();
    seccion.append(confirmacion);
    confirmacion.querySelector('[data-enviado-titulo]').focus({ preventScroll: true });
    irA(seccion, 100);
    setTimeout(() => {
      if (confirmacion.isConnected) lanzarConfeti(confirmacion, confirmacion.querySelector('.enviado__dibujo'));
    }, ESPERA_CONFETI);
  };

  // El error se corrige mientras la persona escribe, pero no aparece antes de enviar
  const alCambiar = ({ target }) => {
    const control = controles.find(({ name }) => name === target.name);
    if (control && control.type !== 'file' && control.closest('.con-error')) mostrarError(control, revisar(control));
  };
  formulario.addEventListener('input', alCambiar);
  formulario.addEventListener('change', alCambiar);

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (boton.classList.contains('esta-enviando')) return;
    aviso.hidden = true;
    controles.forEach((control) => mostrarError(control, revisar(control)));
    const primero = controles.find((control) => control.hasAttribute('aria-invalid'));
    if (primero) {
      primero.focus({ preventScroll: true });
      irA(primero.closest('.campo'), 140);
      return;
    }
    const datos = new FormData(formulario);
    esperar(true);
    try {
      const codigo = await enviar(seccion.dataset, datos);
      confirmar(datos, codigo);
    } catch (error) {
      console.error(error);
      aviso.hidden = false;
    } finally {
      esperar(false);
    }
  });

  formulario.querySelectorAll('[data-solo]').forEach(iniciarLimpieza);
  formulario.querySelectorAll('textarea').forEach(cuidarScroll);
  formulario.querySelectorAll('[data-carga]').forEach(iniciarCarga);
}

export function iniciarFormularios() {
  document.querySelectorAll('[data-formulario]').forEach(iniciarFormulario);
}
