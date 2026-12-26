"""Recorta Archivo a los grosores y anchos que usa la web. Uso: python fuente.py <archivo-latin-wdth-normal.woff2>"""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

f = TTFont(sys.argv[1])
f = instancer.instantiateVariableFont(f, {'wght': (400, 900), 'wdth': (88, 100, 112)})
f.flavor = 'woff2'
f.save('src/fuentes/archivo.woff2')
