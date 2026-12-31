"""Uso: python comparar.py antes.png depois.png  (precisa de Pillow)"""
import sys
from PIL import Image, ImageChops

a, b = (Image.open(p).convert('RGB') for p in sys.argv[1:3])
d = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 24 else 0)
print('pixels diferentes: %.3f%%' % (100 * d.histogram()[255] / (d.width * d.height)), '| area:', d.getbbox())
