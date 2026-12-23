"""Regenera el relieve fijo en milímetros. Python 3, Shapely 2.1+ y GEOS 3.10+.
El hueco rectangular del dorso se triangula con el QR de cada invitación en JS.
"""
from pathlib import Path
from math import cos, sin, pi
import json
from shapely import (Point, LineString, Polygon, box, union_all, orient_polygons,
                     constrained_delaunay_triangles, get_parts)

vino, oro, blanco = range(3)
vertices, caras, indice = [], [], {}


def vert(xy, z):
    p = tuple(round(v, 5) or 0 for v in (*xy, z))
    if p not in indice:
        indice[p] = len(vertices)
        vertices.append(p)
    return indice[p]


def plano(g, z, color, arriba=True):
    for tri in get_parts(constrained_delaunay_triangles(g)):
        pts = orient_polygons(tri, exterior_cw=not arriba).exterior.coords[:-1]
        a, b, c = [vert(pt, z) for pt in pts]
        assert len({a,b,c}) == 3
        caras.append((a, b, c, color))


def paredes(g, h, z, color, tapa=None):
    """Costura de perfiles en el mismo orden, con normales exteriores."""
    for a, b in zip(get_parts(orient_polygons(g)), get_parts(orient_polygons(tapa if tapa is not None else g)), strict=True):
        for lo, hi in zip([a.exterior, *a.interiors], [b.exterior, *b.interiors], strict=True):
            L = [vert(p, h) for p in lo.coords]
            H = [vert(p, z) for p in hi.coords]
            assert len(L) == len(H)
            for i in range(len(L)-1):
                caras.extend([(L[i], L[i+1], H[i+1], color), (L[i], H[i+1], H[i], color)])


def disco(r, punto=(0, 0), n=32):
    return Point(punto).buffer(r, quad_segs=n)


def placa(m):
    return box(-13.45, -13.45, 13.45, 13.45).buffer(4.05-m, quad_segs=14)


def trazo(puntos, r):
    return LineString(puntos).buffer(r, quad_segs=8)


def curva(p, a, b, q, pasos=12):
    return [tuple((1-t)**3*u+3*t*(1-t)**2*v+3*t*t*(1-t)*w+t**3*x
                  for u,v,w,x in zip(p,a,b,q)) for t in (i/pasos for i in range(pasos))]


def lucero(x, y, r):
    pts = curva((0,r),(.16*r,.27*r),(.26*r,.23*r),(.88*r,0))
    return Polygon([(x+u*cos(a)-v*sin(a), y+u*sin(a)+v*cos(a))
                    for a in (0,-pi/2,-pi,-3*pi/2) for u,v in pts]).buffer(.16, quad_segs=3)


ojo = (-13.45, 13.45)
taladro = disco(2, ojo, 20)
ventana = box(-9.45, -13.61, 13.61, 9.45)
plano(placa(.12)-taladro-ventana, 0, blanco, False)
# Taladro pasante y bordes, sin piezas ocultas ni superficies enfrentadas.
for m, h, M, z, color in [(.12,0,0,.2,blanco), (0,.2,0,.6,blanco),
                           (0,.6,0,2.6,vino), (0,2.6,.12,2.9,vino), (.12,2.9,.50,3.2,vino)]:
    paredes(placa(m)-taladro, h, z, color, placa(M)-taladro)

# Un único filete que rodea la anilla. La mitad del trazo se une al ojal.
marco = (placa(1.32)-placa(2.17))-disco(2.76, ojo, 20)
ojal = disco(3.12, ojo, 20)-taladro
orla = union_all([marco,ojal])
# El arco de siete dovelas y la llama siguen el dibujo del sello de Pizzas.
def arco(r, a, b):
    return [(r*cos(a+(b-a)*t/10), -3.23+r*sin(a+(b-a)*t/10)) for t in range(11)]


dovelas=[]
for i in range(7):
    a, b = i*pi/7, (i+1)*pi/7
    dovelas.append(Polygon(arco(8.42,a+.053 if i else a,b-.053 if i<6 else b)+arco(6.02,b-.071 if i<6 else b,a+.071 if i else a)).buffer(.085, quad_segs=3))
fuego = [(.38,1.88),(.53,.46),(-1.45,-.08),(-1.25,-1.34),
         (-1.93,-1.06),(-1.97,-.44),(-1.95,.06),
         (-4.54,-1.41),(-2.57,-3.20),(-.25,-3.20),
         (3.35,-3.20),(3.75,-.16),(.38,1.88)]
llama = Polygon([p for i in range(0,12,3) for p in curva(*fuego[i:i+4])]).buffer(.12,quad_segs=3)
boveda = trazo([(8.14*cos(t*pi/80),-3.23+8.14*sin(t*pi/80)) for t in range(81)],.44)
pies = [box(x,-4.55,x+2.55,-3.22) for x in (-8.55,6)]
sello = union_all([*dovelas, boveda, *pies, llama, lucero(0,8.61,1.94),
                   trazo([(-9.18,-4.65),(9.18,-4.65)],.62),
                   trazo([(-4.27,-6.97),(4.27,-6.97)],.49)])
cerco = disco(13.13)-disco(12.32)
# Dos marcas opuestas rematan el medallón.
detalles = [lucero(x,y,1.41) for x,y in [(11.43,11.43),(-11.43,-11.43),(11.43,-11.43)]]
relieve = union_all([orla, cerco, sello, *detalles])
assert relieve.is_valid and placa(.5).covers(relieve)
plano(placa(.50)-taladro-relieve, 3.2, vino)
paredes(relieve, 3.2, 3.6, oro)
plano(relieve, 3.6, oro)
esquinas = [vert(p, 0) for p in [(-9.45,9.45),(13.61,9.45),(13.61,-13.61),(-9.45,-13.61)]]
destino = Path(__file__).resolve().parents[1]/'public/patata/sello-a1.js'
with destino.open('w') as f:
    f.write('// Geometría generada por scripts/sello-a1.py. Unidades en mm.\n')
    for clave,datos in [('vertices',vertices),('caras',caras),('esquinas',esquinas)]:
        f.write('export const '+clave+'='+json.dumps(datos,separators=(',',':'))+';\n')
print(len(vertices),len(caras),destino)
