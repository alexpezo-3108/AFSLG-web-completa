"""Saca cada página de un PDF como imagen, para el visor de comunicados.

Uso:  python3 herramientas/paginas-pdf.py comunicado.pdf src/assets/documentos/<carpeta>
Necesita pdftoppm (poppler) y Pillow. Escribe pagina-1.webp, pagina-2.webp… de 1600 px de ancho
y muestra el width y height que lleva cada <img> en el HTML.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

pdf, carpeta = sys.argv[1], Path(sys.argv[2])
carpeta.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as temporal:
    subprocess.run(['pdftoppm', '-png', '-scale-to-x', '1600', '-scale-to-y', '-1', pdf, f'{temporal}/p'], check=True)
    for i, png in enumerate(sorted(Path(temporal).glob('p*.png')), 1):
        imagen = Image.open(png).convert('RGB')
        imagen.save(carpeta / f'pagina-{i}.webp', quality=82, method=6)
        print(f'pagina-{i}.webp  width="{imagen.width}" height="{imagen.height}"')
