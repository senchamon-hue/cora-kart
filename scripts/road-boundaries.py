"""Union/offset the closed racing line before triangulating any visible edges.

An offset at each individual curve sample doubles back at tight inside corners.
Polygon erosion/dilation resolves those intersections into one real boundary.
"""
import json
import math
import sys
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

source = json.load(sys.stdin)
centre = Polygon(source['points']).simplify(1e-7, preserve_topology=True)
if not centre.is_valid:
    raise ValueError('The circuit must be a simple closed polygon')
inside_side = 1 if centre.exterior.is_ccw else -1
opening = box(-16, -8.8, 0, 5.2)

def offset(distance):
    return centre.buffer(distance, quad_segs=32, join_style='round')

def band(near, far, side):
    if side == inside_side:
        area = offset(-near).difference(offset(-far))
    else:
        area = offset(far).difference(offset(near))
    return area.difference(opening)

def polygons(geometry):
    if geometry.is_empty:
        return []
    if geometry.geom_type == 'Polygon':
        return [geometry]
    return [p for g in geometry.geoms for p in polygons(g)]

def encode(geometry):
    def points(ring):
        return [[round(x, 5), round(z, 5)] for x, z in list(ring.coords)[:-1]]
    return [{'outer': points(p.exterior), 'holes': [points(h) for h in p.interiors]}
            for p in polygons(geometry) if p.area > .0001]

layers = {'asphalt': encode(offset(6.5).difference(offset(-6.5)))}
for side, suffix in [(-1, 'Left'), (1, 'Right')]:
    for name, near, far in [('pavement', 9.65, 11.5), ('verge', 7.45, 9.6),
                            ('shoulder', 6.5, 7.4), ('edge', 6.22, 6.35),
                            ('barrier', 9.2, 9.65)]:
        layers[name + suffix] = encode(band(near, far, side))
    patches = []
    shoulder = band(6.5, 7.4, side)
    boundary = offset(-6.94 if side == inside_side else 6.94)
    for polygon in polygons(boundary):
        line = polygon.exterior
        count = math.ceil(line.length / 3.5)
        for i in range(count):
            at = (i + .5) * line.length / count
            p = line.interpolate(at)
            a = line.interpolate((at - .1) % line.length)
            b = line.interpolate((at + .1) % line.length)
            length = math.hypot(b.x - a.x, b.y - a.y)
            tx, tz = (b.x - a.x) / length, (b.y - a.y) / length
            rectangle = Polygon([(p.x + tx * u - tz * v, p.y + tz * u + tx * v)
                                 for u, v in [(-.8,-.39),(.8,-.39),(.8,.39),(-.8,.39)]])
            # Trim the entire curb footprint to the resolved shoulder. A block
            # centred on a safe point can still poke across the road at a corner.
            patches.append(rectangle.intersection(shoulder))
    layers['curbs' + suffix] = encode(unary_union(patches))

json.dump({'trackHash': source['trackHash'], 'layers': layers}, sys.stdout, separators=(',', ':'))
