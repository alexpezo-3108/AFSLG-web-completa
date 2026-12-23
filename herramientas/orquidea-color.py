# Pinta la orquídea 3D con los colores del logo: genera orquidea-color-frente.webp y orquidea-color-canto.webp
# Uso: python3 herramientas/orquidea-color.py src/assets/logos   (necesita numpy y Pillow; antes, orquidea.py)
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

carpeta = sys.argv[1]
abrir = lambda nombre: Image.open(f'{carpeta}/{nombre}.webp').convert('RGBA')
frente, canto, logo = abrir('orquidea-frente'), abrir('orquidea-canto'), abrir('orquidea-color')
logo = logo.crop(logo.getchannel('A').point(lambda a: 255 * (a > 128)).getbbox()).resize(frente.size, Image.LANCZOS)

# El color del logo se extiende fuera de su borde, para que el canto no quede sin pintar
datos = np.asarray(logo, float)
peso = (datos[..., 3:] > 240).astype(float)
color = datos[..., :3] * peso
relleno, falta = color.copy(), 1 - peso
for radio in (1, 2, 4, 8, 16):
    borrar = lambda x: np.asarray(Image.fromarray(x.astype('uint8')).filter(ImageFilter.BoxBlur(radio)), float)
    p = borrar(peso[..., 0] * 255)[..., None] / 255
    c = np.minimum(np.dstack([borrar(color[..., i]) for i in range(3)]) / np.maximum(p, 1e-4), 255)
    listo = (p > .1) & (falta > 0)
    relleno = np.where(listo, c, relleno)
    falta = np.where(listo, 0, falta)
pintura = relleno / 255


def huecos(alfa):
    fuera = Image.new('L', (alfa.width + 2, alfa.height + 2))
    fuera.paste(alfa.point(lambda a: 255 * (a > 100)), (1, 1))
    ImageDraw.floodfill(fuera, (0, 0), 128)
    return np.asarray(fuera)[1:-1, 1:-1] == 0


def pintar(pieza, contraste, nivel, brillo, dorado=0):
    x = np.asarray(pieza, float) / 255
    hueco = huecos(pieza.getchannel('A'))
    luz = np.where(hueco, .66, x[..., 0])[..., None]
    alfa = np.where(hueco, 1, x[..., 3])[..., None]
    y = pintura * (luz / .95) ** contraste * nivel
    # Un amarillo en sombra se ve oliva: se lleva hacia el dorado
    y[..., 1] *= 1 - dorado * np.clip((pintura[..., 0] - pintura[..., 1] + .12) / .2, 0, 1)
    y = y + (1 - y) * np.clip((luz - .955) / .045, 0, 1) * brillo
    return Image.fromarray((np.dstack([y, alfa]).clip(0, 1) * 255).round().astype('uint8'), 'RGBA')


for nombre, imagen in (('frente', pintar(frente, 1.5, 1.02, .34)), ('canto', pintar(canto, 1.2, .96, 0, .14))):
    imagen.save(f'{carpeta}/orquidea-color-{nombre}.webp', quality=92, method=6)
