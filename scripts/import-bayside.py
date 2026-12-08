"""Prepare licensed OSM geometry; never read coordinates from the Google screenshot.

Usage: python3 scripts/import-bayside.py /path/to/osm-api-extract.xml
The screenshot supplies user route intent only (road choices, not geometry).
"""
import sys, json, math, hashlib
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
xml = ET.parse(source).getroot()
nodes = {int(n.attrib['id']): n for n in xml.findall('node')}
ways = {int(w.attrib['id']): w for w in xml.findall('way')}
origin = (53.3914757, -6.1450866)  # Shared OSM node 257301806, north-west junction.
R = 6371008.8
def tags(e): return {t.attrib['k']: t.attrib['v'] for t in e.findall('tag')}
def point(node_id):
    n = nodes[node_id]
    lat, lon = float(n.attrib['lat']), float(n.attrib['lon'])
    return [round(R * math.radians(lon-origin[1]) * math.cos(math.radians(origin[0])), 3),
            round(-R * math.radians(lat-origin[0]), 3)]
def refs(w): return [int(n.attrib['ref']) for n in w.findall('nd')]

# Ordered, connected OSM nodes: down the west edge, east along the south edge,
# through the shop-side dogleg, and back along the north-east edge.
spec = [(23750077, False, None), (23750089, False, None),
        (1317295827, True, None), (23750169, True, 257301618),
        (23750059, False, None)]
route_ids, segments = [], []
for way_id, reverse, stop in spec:
    w = ways[way_id]
    ids = refs(w)[::(-1 if reverse else 1)]
    if stop is not None: ids = ids[:ids.index(stop)+1]
    if route_ids: assert route_ids[-1] == ids[0], f'Disconnected way {way_id}'
    route_ids.extend(ids if not route_ids else ids[1:])
    segments.append({'osmWay': way_id, 'name': tags(w)['name'], 'points': [point(i) for i in ids]})
assert route_ids[0] == route_ids[-1]
route = [point(i) for i in route_ids]
length = sum(math.dist(a, b) for a, b in zip(route, route[1:]))

def nearest(p):
    best = float('inf')
    for a, b in zip(route, route[1:]):
        dx, dz = b[0]-a[0], b[1]-a[1]
        den = dx*dx+dz*dz
        t = max(0, min(1, ((p[0]-a[0])*dx+(p[1]-a[1])*dz)/den))
        best = min(best, math.dist(p, [a[0]+t*dx, a[1]+t*dz]))
    return best

context_roads, buildings, greens = [], [], []
route_way_ids = {s['osmWay'] for s in segments}
for way_id, w in ways.items():
    t = tags(w)
    try: pts = [point(i) for i in refs(w)]
    except KeyError: continue
    if not pts: continue
    cx = sum(p[0] for p in pts)/len(pts)
    cz = sum(p[1] for p in pts)/len(pts)
    # Retain the circuit and its immediate surroundings, including its infield.
    if not (-150 < cx < 355 and -75 < cz < 465): continue
    if t.get('building') and len(pts)>3 and pts[0]==pts[-1]:
        is_home = t.get('addr:street')=='Verbena Lawn' and t.get('addr:housenumber')=='3'
        # Do not slide buildings around to accommodate widened racing surfaces.
        # Omit any footprint that intersects the playable barrier envelope.
        if any(nearest(p)<11 for p in pts) and not is_home: continue
        levels = t.get('building:levels')
        try: height = min(16, max(3, float(levels)*3)) if levels else 6
        except ValueError: height = 6
        buildings.append({'osmWay':way_id, 'points':pts, 'height':height,
                          'heightSource':'levels × 3 m proxy' if levels else '6 m proxy',
                          'home':is_home})
    if t.get('highway') in ['residential','service','unclassified'] and way_id not in route_way_ids:
        context_roads.append({'osmWay':way_id, 'name':t.get('name',''), 'points':pts})
    if len(pts)>3 and pts[0]==pts[-1] and (t.get('landuse') in ['grass','recreation_ground','village_green'] or t.get('leisure') in ['park','pitch','playground'] or t.get('natural') in ['wood','scrub']):
        greens.append({'osmWay':way_id,'points':pts})
home = next(b for b in buildings if b['home'])
home_center = [sum(p[j] for p in home['points'][:-1])/(len(home['points'])-1) for j in [0,1]]
data = {
 'metadata': {'name':'Bayside estate circuit','source':'© OpenStreetMap contributors',
   'license':'ODbL-1.0','licenseUrl':'https://opendatacommons.org/licenses/odbl/1-0/',
   'attributionUrl':'https://www.openstreetmap.org/copyright','retrieved':'2026-10-27',
   'sourceUrl':'https://www.openstreetmap.org/api/0.6/map?bbox=-6.1489,53.3874,-6.1402,53.3921',
   'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),
   'originLatLon':origin,'projection':'local equirectangular metres, x east / z south',
   'routeLengthMetres':round(length,1),'status':'road-layout prototype; user route/house photo review pending',
   'adaptations':['Uniform 13 m race road and 18.4 m barrier corridor; not surveyed street widths.',
     'Corner easing trims at most 4 m along each adjoining segment; no added road connections.',
     'Level terrain pending slope references.',
     'Building footprints from OSM; neutral proxy heights, no inferred facades/roofs/gardens.',
     'Some footprint blocks omitted where they conflict with the widened race corridor.']},
 'route':route[:-1], 'segments':segments, 'homeCenter':home_center,
 'buildings':buildings,'contextRoads':context_roads,'greens':greens
}
target=root/'public'/'data'; target.mkdir(parents=True,exist_ok=True)
(target/'bayside.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print(json.dumps({'length_m':round(length,1),'buildings':len(buildings),'context_roads':len(context_roads),'greens':len(greens),'home_osm_way':home['osmWay'],'home_center_m':home_center,'file':str(target/'bayside.json')}))
