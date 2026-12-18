import json, math, os, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
geo = json.load(open(os.path.join(ROOT, 'assets/data/rou.geo.json')))
coords = geo['features'][0]['geometry']['coordinates'][0]

# equirectangular projection, aspect corrected at ~45.3N
LON_MIN, LON_MAX = 19.7, 30.1
LAT_MIN, LAT_MAX = 43.2, 48.6
W, H = 800, 640
coslat = math.cos(math.radians(45.3))
SX = W / ((LON_MAX-LON_MIN) * coslat * 1.09)
SX = min(SX, H / (LAT_MAX-LAT_MIN)) * coslat
SY = H / (LAT_MAX-LAT_MIN)
# compute origin to center
def proj(lon, lat):
    return ((lon-LON_MIN)*SX*1.09, (LAT_MAX-lat)*SY)
xs = [proj(lon,lat)[0] for lon,lat in coords]; ys=[proj(lon,lat)[1] for lon,lat in coords]
minx,maxx=min(xs),max(xs); miny,maxy=min(ys),max(ys)
OX = (W-(maxx-minx))/2-minx + 10
OY = (H-(maxy-miny))/2-miny + 2
def P(lon, lat):
    x,y = proj(lon,lat); return (round(x+OX,1), round(y+OY,1))
def path(points):
    pts=[P(lon,lat) for lon,lat in points]
    return 'M'+' L'.join(f'{x},{y}' for x,y in pts)+' Z'
country = None
# GeoJSON could be Polygon; build path from coordinates with holes if any
def ring_path(ring):
    pts=[P(lon,lat) for lon,lat in ring]
    return 'M'+' L'.join(f'{x},{y}' for x,y in pts)+' Z'
country = ring_path(coords)

regions = {
 'oltenia': [(22.35,44.55),(22.55,44.95),(22.85,45.35),(23.35,45.6),(23.85,45.64),(24.3,45.66),(24.36,45.15),(24.26,44.85),(24.15,44.5),(23.95,43.95),(23.35,43.72),(22.75,43.82),(22.35,44.1),(22.25,44.35)],
 'muntenia': [(24.32,45.64),(24.9,45.72),(25.55,45.78),(26.2,45.8),(26.75,45.68),(27.35,45.48),(27.85,45.22),(27.82,44.78),(27.38,44.32),(26.8,43.98),(26.2,43.77),(25.5,43.67),(24.88,43.72),(24.12,43.88),(23.95,43.95),(24.15,44.5),(24.26,44.85),(24.36,45.15)],
 'transylvania': [(22.55,45.42),(22.62,45.8),(22.95,46.15),(23.55,46.35),(24.2,46.38),(24.85,46.6),(25.35,46.88),(25.78,46.88),(25.95,46.48),(25.98,46.02),(25.62,45.68),(24.9,45.58),(24.32,45.55),(23.85,45.48),(23.35,45.36),(22.95,45.2)],
 'moldavia': [(25.0,46.72),(25.22,47.12),(25.52,47.52),(25.92,47.92),(26.38,48.12),(26.82,47.92),(27.22,47.62),(27.62,47.32),(28.02,47.02),(28.22,46.52),(28.12,46.02),(27.92,45.52),(27.86,45.22),(27.35,45.48),(26.75,45.68),(26.2,45.8),(25.55,45.78),(25.32,46.02)],
 'dobruja': [(27.38,44.32),(27.82,44.78),(28.18,45.22),(28.8,45.32),(29.2,45.12),(29.72,44.82),(29.5,44.22),(28.92,43.82),(28.42,43.72),(27.82,43.82),(27.4,44.02)],
}
labels = [
 ('muntenia','МУНТЕНИЯ',26.52,44.96, 0),
 ('oltenia','ОЛТЕНИЯ',23.25,44.95, 0),
 ('transylvania','ТРАНСИЛЬВАНИЯ',24.4,46.55, 0),
 ('moldavia','МОЛДАВИЯ',27.05,46.85, 0),
 ('dobruja','ДОБРУДЖА',28.58,44.6, 0),
 ('banat','БАНАТ',21.15,45.2, 0),
 ('crisana','КРИШАНА',21.9,46.55, 0),
 ('maramures','МАРАМУРЕШ',23.85,47.7, 0),
 ('bucovina','БУКОВИНА',25.6,47.72, 0),
]
major_cities = [
 ('Бухарест',26.10,44.43,'left'),
 ('Тырговиште',25.46,44.93,'left'),
 ('Крайова',23.82,44.32,'left'),
]
monuments = [
 ('Синая',25.55,45.35,'right', 'sinaia'),
 ('Могошоая',25.98,44.53,'right','mogosoaia'),
 ('Хурезь',23.98,45.15,'left','hurezi'),
]
# rivers
olt = [(25.55,46.55),(25.2,46.1),(25.05,45.55),(24.55,45.25),(24.36,45.12),(24.35,44.9),(24.22,44.55),(24.12,44.2),(24.0,43.8)]
danube = [(22.55,44.55),(22.85,44.3),(23.35,43.85),(23.95,43.72),(24.8,43.68),(25.6,43.65),(26.5,43.8),(27.35,44.0),(27.9,44.15),(28.45,44.35),(29.0,44.55),(29.55,44.78)]

def path_line(points):
    pts=[P(lon,lat) for lon,lat in points]
    return 'M'+' L'.join(f'{x},{y}' for x,y in pts)

svg=[]
svg.append(f'<svg class="map-svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="map-title map-desc" preserveAspectRatio="xMidYMid meet">')
svg.append('''<title id="map-title">Схема исторических областей Румынии: Мунтения, Олтения и Валахия</title>
<desc id="map-desc">Мунтения расположена к востоку от реки Олт, Олтения — к западу. Показаны Синая, Могошоая и Хурезь. Границы условны.</desc>''')
svg.append(f'<defs><clipPath id="ro-clip"><path d="{country}"/></clipPath></defs>')
# subtle shadow / paper country
svg.append(f'<path d="{country}" fill="rgba(249,242,230,.68)" stroke="none" transform="translate(5,6)" opacity=".35"/>')
# regions clipped
for key, pts in regions.items():
    svg.append(f'<path class="region region--{key}" data-map-region="{key}" tabindex="0" role="button" aria-label="{key}" d="{path(pts)}" clip-path="url(#ro-clip)"/>')
# country outline
svg.append(f'<path d="{country}" class="country" fill="none"/>')
# rivers
svg.append(f'<path class="river" d="{path_line(olt)}"/>')
svg.append(f'<path class="river river--danube" d="{path_line(danube)}" opacity=".45"/>')
# region labels
for key,label,lon,lat,rot in labels:
    x,y=P(lon,lat)
    if key in ('banat','crisana','maramures','bucovina'):
        svg.append(f'<text class="map-label map-label--small" x="{x}" y="{y}" text-anchor="middle" opacity=".55">{label}</text>')
    else:
        svg.append(f'<text class="map-label map-label--region" x="{x}" y="{y}" text-anchor="middle">{label}</text>')
# river labels
x,y=P(24.55,44.7); svg.append(f'<text class="map-label map-label--water" x="{x}" y="{y}" text-anchor="middle" transform="rotate(78 {x} {y})">Олт</text>')
x,y=P(26.6,43.63); svg.append(f'<text class="map-label map-label--water" x="{x}" y="{y}" text-anchor="middle">Дунай</text>')
# major cities
for name,lon,lat,anchor in major_cities:
    x,y=P(lon,lat)
    svg.append(f'<circle class="city-dot" cx="{x}" cy="{y}" r="3.3"/>')
    if anchor=='left':
        svg.append(f'<text class="city-label" x="{x-7}" y="{y+3}" text-anchor="end">{name}</text>')
    else:
        svg.append(f'<text class="city-label" x="{x+7}" y="{y+3}">{name}</text>')
# monuments
for name,lon,lat,anchor,key in monuments:
    x,y=P(lon,lat)
    svg.append(f'<circle class="monument-ring" cx="{x}" cy="{y}" r="9.5"/>')
    svg.append(f'<circle class="monument-dot" data-monument="{key}" cx="{x}" cy="{y}" r="4.2"/>')
    if key=='sinaia':
        lx,ly=x+14,y-8
        svg.append(f'<path class="monument-line" d="M{x+3},{y-2} L{lx-4},{ly+2}"/>')
        svg.append(f'<text class="monument-label" x="{lx}" y="{ly}" text-anchor="start">{name}</text>')
    elif key=='mogosoaia':
        lx,ly=x+16,y+19
        svg.append(f'<path class="monument-line" d="M{x+3},{y+2} L{lx-4},{ly-4}"/>')
        svg.append(f'<text class="monument-label" x="{lx}" y="{ly}" text-anchor="start">{name}</text>')
    else:
        lx,ly=x-14,y-8
        svg.append(f'<path class="monument-line" d="M{x-3},{y-2} L{lx+4},{ly+2}"/>')
        svg.append(f'<text class="monument-label" x="{lx}" y="{ly}" text-anchor="end">{name}</text>')
# compass
cx,cy=W-70,60
svg.append(f'<circle class="compass" cx="{cx}" cy="{cy}" r="20"/>')
svg.append(f'<path class="compass" d="M{cx},{cy-29} L{cx-5},{cy+3} L{cx},{cy-2} L{cx+5},{cy+3} Z" fill="rgba(73,47,22,.55)" stroke="none"/>')
svg.append(f'<text class="compass-text" x="{cx}" y="{cy-34}" text-anchor="middle">С</text>')
# scale bar 50 km (~0.45 deg lat)
sx0,sy0=58,H-30
bar=50/111.0*SY
svg.append(f'<path class="compass" d="M{sx0},{sy0} h{bar:.1f}" stroke="rgba(80,52,26,.55)" stroke-width="3"/>')
svg.append(f'<text class="compass-text" x="{sx0}" y="{sy0-8}" text-anchor="start">0</text>')
svg.append(f'<text class="compass-text" x="{sx0+bar:.1f}" y="{sy0-8}" text-anchor="middle">50 км</text>')
svg.append('</svg>')
svg='\n'.join(svg)
open(os.path.join(ROOT,'src/partials/map.svg'),'w').write(svg)
print('map written', len(svg))
