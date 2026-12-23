"""Grano para fondos oscuros: puntos blancos y negros al azar. Uso: python3 herramientas/ruido-claro.py"""
import random
from pathlib import Path

from PIL import Image

LADO = 220
FUERZA = 17  # transparencia típica de un punto, de 0 a 255
PASO = 6  # menos tonos distintos, archivo más liviano

random.seed(7)
puntos = []
for _ in range(LADO * LADO):
    valor = random.gauss(0, FUERZA)
    tono = 255 if valor > 0 else 0
    puntos.append((tono, min(60, round(abs(valor) / PASO) * PASO)))

imagen = Image.new('LA', (LADO, LADO))
imagen.putdata(puntos)
destino = Path(__file__).parent.parent / 'src/assets/iconos/ruido-claro.png'
imagen.save(destino, optimize=True)
print(destino.name, destino.stat().st_size, 'bytes')
