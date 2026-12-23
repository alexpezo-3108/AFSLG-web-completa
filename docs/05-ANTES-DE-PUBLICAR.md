# Antes de publicar

Lo que falta para que la web salga. Las direcciones van en `src/datos/enlaces.json`; después se corre `node construir.mjs`.

## 1. Formularios de Contacto y Buzón
Hoy están en modo de prueba: **muestran la confirmación, pero no envían nada**. No publicar así. Los mensajes deben llegar a `mesadepartes@afslg.org`.

La web ya revisa los campos, muestra "Enviando…", los errores y la confirmación. Falta el servidor:

- Crear la dirección que recibe cada formulario y ponerla en `formularioContacto` y `formularioBuzon`. Puede ser la misma para los dos. Si está en otro dominio, debe permitir CORS desde la web.
- Recibe un `POST` `multipart/form-data`:

| Campo | Contacto | Buzón |
|---|---|---|
| `nombres` | Obligatorio, solo letras, máximo 80 | Igual |
| `celular` | Obligatorio, 9 dígitos, empieza en 9 | Igual |
| `correo` | Opcional, máximo 120 | Igual |
| `asunto` | Obligatorio | No va |
| `tipo` | No va | Obligatorio: `queja`, `sugerencia` o `felicitacion` |
| `mensaje` | Obligatorio, máximo 3000 | Igual |
| `comunidad` | No va | Opcional, máximo 80 |
| `adjunto` | No va | Opcional, un archivo |
| `acepto` | `si` | `si` |
| `web` | Trampa: llega vacío | Trampa: llega vacío |

- Responde `200` con `{ "enviado": true, "codigo": "CON-2026-0148" }`. Sin `codigo`, la línea "N.º de atención" no aparece. Con cualquier otra respuesta, la web muestra "No pudimos enviar tu mensaje".
- **Número de atención:** si se va a usar, el servidor lo genera y lo guarda. Los de prueba son `CON-2026-0000` y `BZ-2026-0000`.
- **Correo:** enviar por SMTP con una cuenta del dominio, con SPF, DKIM y DMARC para que no llegue a spam. Si la persona dejó su correo, va en "Responder a", nunca como remitente.
- **Volver a revisar todo en el servidor**, con las mismas reglas de la tabla, porque lo que valida la página se puede saltar: campos obligatorios, largo máximo y texto escapado al armar el correo. Sin saltos de línea en lo que vaya al asunto o a las cabeceras.

**Archivos adjuntos (Buzón)**
- Un archivo JPG, PNG o PDF de hasta 10 MB. Revisar el tipo por el contenido, no por el nombre.
- Subir los límites del servidor por encima de 10 MB. En PHP: `upload_max_filesize` y `post_max_size`.
- Confirmar que el correo acepta ese peso: un adjunto crece cerca de un tercio al enviarse.
- Si se guardan, que sea fuera de la carpeta pública, con otro nombre y con un plazo para borrarlos.

**Protección contra spam**
- Descartar el mensaje si `web` llega con texto.
- Limitar los envíos por IP.
- **Captcha:** NERD eligió la casilla visible, reCAPTCHA v2 ("No soy un robot"), tamaño normal. Su espacio, de 304 × 78, ya está en los dos formularios, en la fila del botón (`data-captcha`, en `formulario-enviar.html`). En pantallas angostas se achica solo y el botón baja.
  - Crear las claves con una cuenta de la AFSLG y poner el captcha dentro de `data-captcha`, en lugar del texto "Espacio para reCAPTCHA". Ese texto se quita solo al conectar el formulario; un espacio vacío no ocupa lugar.
  - No dejar enviar sin marcarlo, con un mensaje como los demás.
  - El token viaja con los demás campos (`g-recaptcha-response`) y se verifica en el servidor. Sin esa verificación no protege.
  - Reiniciarlo si el envío falla y al tocar "Enviar otro mensaje".
  - Mencionarlo en la Política de privacidad.

**Probar:** enviar los dos formularios, con y sin adjunto, con un archivo de más de 10 MB y con el servidor apagado.

## 2. Portal de proveedores
- Es un PHP que se conecta en desarrollo. Cambiar `proveedores` en `src/datos/enlaces.json`. Se actualizan la barra superior, el menú móvil y el footer.
- Mientras tanto lleva a `/convocatorias`.

## 3. Dominio y hosting
- Confirmar el dominio en `sitio`, en `construir.mjs`. Por ahora es `https://afslg.org`. Lo usan Google, el sitemap y las tarjetas al compartir.
- Subir el contenido de `dist/`, con HTTPS.
- Mostrar `404.html` cuando una dirección no existe.
- Probar la web en Safari, iPhone y Firefox. Hasta ahora solo se probó en Chromium.

## 4. Contenido que entrega la Asociación
- Textos legales y fecha de Privacidad y Términos. Hoy tienen párrafos de ejemplo.
