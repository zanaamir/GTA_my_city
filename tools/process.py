import sys, json, math, random
sys.path.insert(0, '/home/claude/tools')
from pm import *

Z = 14
import os
CITY = os.environ.get('CITY', 'ky')
if CITY == 'gen':
    LAT0, LON0 = float(os.environ['LAT']), float(os.environ['LON'])
    HW, HH = float(os.environ['HW']), float(os.environ['HH'])
    AX0, AX1, AZ0, AZ1 = -HW, HW, -HH, HH
    CITYNAME = os.environ['NAME']; OUT = os.environ['OUT']
elif CITY == 'hd':
    LAT0, LON0 = 32.4375, 34.9175
    AX0, AX1, AZ0, AZ1 = -2000, 2000, -1500, 1500
    CITYNAME = 'חדרה'; OUT = '/home/claude/hadera/data.json'
else:
    LAT0, LON0 = 32.318, 34.932
    AX0, AX1, AZ0, AZ1 = -1350, 2150, -1000, 1350   # game area (meters, x east, z south)
    CITYNAME = 'כפר יונה'; OUT = '/home/claude/game/data.json'
MLON = 111320 * math.cos(math.radians(LAT0))
random.seed(1977)


def tomet(tx, ty, px, py, ext):
    X = tx + px / ext; Y = ty + py / ext
    lon = X / 2 ** Z * 360 - 180
    lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * Y / 2 ** Z))))
    return ((lon - LON0) * 111320 * math.cos(math.radians(LAT0)), -(lat - LAT0) * 110574)


def clip_line(pts, e):
    # clip polyline to [0,e]^2, returns list of polylines
    out = []; cur = []
    def ins(p): return 0 <= p[0] <= e and 0 <= p[1] <= e
    def seg_clip(a, b):
        t0, t1 = 0.0, 1.0; dx = b[0] - a[0]; dy = b[1] - a[1]
        for p, q in ((-dx, a[0]), (dx, e - a[0]), (-dy, a[1]), (dy, e - a[1])):
            if p == 0:
                if q < 0: return None
            else:
                r = q / p
                if p < 0:
                    if r > t1: return None
                    t0 = max(t0, r)
                else:
                    if r < t0: return None
                    t1 = min(t1, r)
        return ((a[0] + t0 * dx, a[1] + t0 * dy), (a[0] + t1 * dx, a[1] + t1 * dy))
    for i in range(len(pts) - 1):
        c = seg_clip(pts[i], pts[i + 1])
        if not c:
            if cur: out.append(cur); cur = []
            continue
        if not cur: cur = [c[0]]
        elif abs(cur[-1][0] - c[0][0]) > 1e-6 or abs(cur[-1][1] - c[0][1]) > 1e-6:
            out.append(cur); cur = [c[0]]
        cur.append(c[1])
        if not ins(pts[i + 1]): out.append(cur); cur = []
    if cur: out.append(cur)
    return [l for l in out if len(l) > 1]


def clip_poly(pts, e):
    def clip(poly, inside, inter):
        res = []
        for i in range(len(poly)):
            a, b = poly[i - 1], poly[i]
            if inside(b):
                if not inside(a): res.append(inter(a, b))
                res.append(b)
            elif inside(a): res.append(inter(a, b))
        return res
    def ix(xv):
        return lambda a, b: (xv, a[1] + (b[1] - a[1]) * (xv - a[0]) / (b[0] - a[0]))
    def iy(yv):
        return lambda a, b: (a[0] + (b[0] - a[0]) * (yv - a[1]) / (b[1] - a[1]), yv)
    p = pts[:-1] if pts and pts[0] == pts[-1] else pts
    for ins_, it in ((lambda q: q[0] >= 0, ix(0)), (lambda q: q[0] <= e, ix(e)), (lambda q: q[1] >= 0, iy(0)), (lambda q: q[1] <= e, iy(e))):
        if not p: break
        p = clip(p, ins_, it)
    return p


def in_area(x, z, m=0): return AX0 - m <= x <= AX1 + m and AZ0 - m <= z <= AZ1 + m


roads = []; paths = []; land = []; bld = []; pois = []
x0, y0 = lonlat_to_tile(LON0 + AX0 / MLON, LAT0 - AZ0 / 110574, Z)
x1, y1 = lonlat_to_tile(LON0 + AX1 / MLON, LAT0 - AZ1 / 110574, Z)
for tx in range(int(x0), int(x1) + 1):
    for ty in range(int(y0), int(y1) + 1):
        t = find(zxy_to_id(Z, tx, ty))
        if not t: continue
        L = decode(t)
        for lname, (ext, feats) in L.items():
            for gt, p, rings in feats:
                k = p.get('kind'); kd = p.get('kind_detail')
                if lname == 'roads' and gt == 2:
                    for r in rings:
                        for part in clip_line(r, ext):
                            pts = [tomet(tx, ty, a, b, ext) for a, b in part]
                            if not any(in_area(x, z, 150) for x, z in pts): continue
                            rec = {'k': k, 'd': kd, 'n': p.get('name:he') or p.get('name') or '', 'o': 1 if p.get('oneway') == 'yes' else 0, 'p': pts}
                            if k in ('path',) or kd in ('footway', 'pedestrian', 'cycleway', 'steps', 'path', 'track', 'bridleway'):
                                paths.append(rec)
                            elif k in ('major_road', 'minor_road', 'highway') or kd in ('living_street', 'service'):
                                roads.append(rec)
                elif lname in ('landuse', 'water') and gt == 3:
                    # treat each outer ring separately (holes ignored)
                    for r in rings:
                        cp = clip_poly(r, ext)
                        if len(cp) < 3: continue
                        pts = [tomet(tx, ty, a, b, ext) for a, b in cp]
                        area = sum(pts[i - 1][0] * pts[i][1] - pts[i][0] * pts[i - 1][1] for i in range(len(pts))) / 2
                        if abs(area) < 30: continue
                        if not any(in_area(x, z, 400) for x, z in pts): continue
                        land.append({'k': 'water' if lname == 'water' else k, 'p': pts, 'a': abs(area)})
                elif lname == 'buildings' and gt == 3:
                    for r in rings:
                        cp = clip_poly(r, ext)
                        if len(cp) < 3: continue
                        pts = [tomet(tx, ty, a, b, ext) for a, b in cp]
                        if not any(in_area(x, z) for x, z in pts): continue
                        bld.append({'h': p.get('height') or 7, 'p': pts})
                elif lname == 'pois' and gt == 1 and p.get('name'):
                    x, z = tomet(tx, ty, rings[0][0][0], rings[0][0][1], ext)
                    if in_area(x, z): pois.append({'n': p.get('name:he') or p['name'], 'k': k, 'x': x, 'z': z, 'mz': p.get('min_zoom', 0)})

# ------- width per road ---------
def width(r):
    k, d = r['k'], r['d']
    if k == 'highway': return 20
    if d in ('trunk', 'primary'): return 15
    if d in ('trunk_link', 'primary_link', 'secondary_link', 'tertiary_link'): return 8
    if d in ('secondary', 'tertiary'): return 12
    if d in ('service',): return 6
    if d in ('living_street',): return 7
    return 9
for r in roads: r['w'] = width(r)

# ------- repair junctions: endpoints lying on/near other roads become shared vertices ---------
def _fix_junctions(tol=1.6):
    for r in roads: r['p']=[list(q) for q in r['p']]
    eps=[]
    for ri,r in enumerate(roads):
        eps.append((ri,0)); eps.append((ri,len(r['p'])-1))
    # snap endpoints to nearby endpoints
    for k,(ri,vi) in enumerate(eps):
        p=roads[ri]['p'][vi]
        for (rj,vj) in eps[:k]:
            q=roads[rj]['p'][vj]
            if q is not p and 0<math.hypot(p[0]-q[0],p[1]-q[1])<tol: p[0],p[1]=q[0],q[1]; break
    # insert endpoints into other roads' segments
    G2=30; grid={}
    for ri,r in enumerate(roads):
        P=r['p']
        for i in range(len(P)-1):
            a,b=P[i],P[i+1]
            for gx in range(int(math.floor(min(a[0],b[0])/G2))-1,int(math.floor(max(a[0],b[0])/G2))+2):
                for gz in range(int(math.floor(min(a[1],b[1])/G2))-1,int(math.floor(max(a[1],b[1])/G2))+2):
                    grid.setdefault((gx,gz),set()).add(ri)
    ins={}
    for (ri,vi) in eps:
        p=roads[ri]['p'][vi]
        for rj in grid.get((int(math.floor(p[0]/G2)),int(math.floor(p[1]/G2))),()):
            if rj==ri: continue
            P=roads[rj]['p']
            if any(abs(q[0]-p[0])<.01 and abs(q[1]-p[1])<.01 for q in P): continue
            for i in range(len(P)-1):
                a,b=P[i],P[i+1];dx,dz=b[0]-a[0],b[1]-a[1];L2=dx*dx+dz*dz
                if L2<1e-6: continue
                t=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L2
                if 0.0<t<1.0 and math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1])<tol:
                    ins.setdefault(rj,[]).append((i,t,(p[0],p[1]))); break
    n=0
    for rj,L in ins.items():
        P=roads[rj]['p']; L.sort(key=lambda x:(-x[0],-x[1]))
        for i,t,q in L: P.insert(i+1,[q[0],q[1]]); n+=1
    for r in roads: r['p']=[tuple(q) for q in r['p']]
    print('junction vertices inserted',n)
_fix_junctions()

# ------- spatial grid of road segments ----------
G = 40
seggrid = {}
for ri, r in enumerate(roads):
    P = r['p']
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]
        for gx in range(int(math.floor(min(a[0], b[0]) / G)) - 1, int(math.floor(max(a[0], b[0]) / G)) + 2):
            for gz in range(int(math.floor(min(a[1], b[1]) / G)) - 1, int(math.floor(max(a[1], b[1]) / G)) + 2):
                seggrid.setdefault((gx, gz), []).append((a, b, r['w']))
for p in paths:
    P = p['p']
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]
        for gx in range(int(math.floor(min(a[0], b[0]) / G)) - 1, int(math.floor(max(a[0], b[0]) / G)) + 2):
            for gz in range(int(math.floor(min(a[1], b[1]) / G)) - 1, int(math.floor(max(a[1], b[1]) / G)) + 2):
                seggrid.setdefault((gx, gz), []).append((a, b, 3))


def segdist(px, pz, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dz * dz
    t = 0 if L2 == 0 else max(0, min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / L2))
    return math.hypot(px - a[0] - t * dx, pz - a[1] - t * dz)


def road_clear(px, pz, margin):
    for (a, b, w) in seggrid.get((int(math.floor(px / G)), int(math.floor(pz / G))), []):
        if segdist(px, pz, a, b) < w / 2 + margin: return False
    return True


def pip(x, z, P):
    c = False
    for i in range(len(P)):
        x1, z1 = P[i]; x2, z2 = P[i - 1]
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1: c = not c
    return c

def bbox(P):
    xs = [p[0] for p in P]; zs = [p[1] for p in P]
    return (min(xs), max(xs), min(zs), max(zs))

for l in land: l['b'] = bbox(l['p'])
def kinds_at(x, z):
    ks = set()
    for l in land:
        b = l['b']
        if b[0] <= x <= b[1] and b[2] <= z <= b[3] and pip(x, z, l['p']): ks.add(l['k'])
    return ks

# ------- procedural houses ----------
houses = []; hgrid = {}
HG = 30
def h_ok(x, z, rad):
    gx, gz = int(math.floor(x / HG)), int(math.floor(z / HG))
    for i in range(gx - 1, gx + 2):
        for j in range(gz - 1, gz + 2):
            for (hx, hz, hr) in hgrid.get((i, j), []):
                if math.hypot(hx - x, hz - z) < hr + rad: return False
    return True
def h_add(x, z, rad):
    hgrid.setdefault((int(math.floor(x / HG)), int(math.floor(z / HG))), []).append((x, z, rad))

# OSM buildings occupy space
for b in bld:
    bb = bbox(b['p']); cx = (bb[0] + bb[1]) / 2; cz = (bb[2] + bb[3]) / 2
    h_add(cx, cz, max(bb[1] - bb[0], bb[3] - bb[2]) / 2)

# ------- real address points (niryariv/israel_addresses, ITM->WGS84) ---------
import csv, re
_n2 = lambda t: re.sub(r'[\s\-–־\'"׳״()יו]', '', t)
ADDR = []
for row in csv.reader(open('/home/claude/data/addr/with_wgs.csv', encoding='utf8')):
    if len(row) < 5 or ',' not in row[0] or _n2(row[0].rsplit(',', 1)[1]) != _n2(CITYNAME): continue
    m = re.match(r'^(.*?)\s+(\d+)\s*([א-ת]?)\s*,', row[0])
    if not m: continue
    lon, lat = float(row[3]), float(row[4])
    x = (lon - LON0) * 111320 * math.cos(math.radians(LAT0)); z = -(lat - LAT0) * 110574
    ADDR.append([m.group(1).strip(), m.group(2) + m.group(3), round(x, 1), round(z, 1)])
print('addresses', len(ADDR))

def corners(x, z, w, d, rot):
    c, s = math.cos(rot), math.sin(rot); out = []
    for sx, sz in ((1, 1), (1, -1), (-1, 1), (-1, -1), (1, 0), (-1, 0), (0, 1), (0, -1)):
        lx, lz = sx * w / 2, sz * d / 2
        out.append((x + lx * c - lz * s, z + lx * s + lz * c))
    return out

# houses at real address points not covered by an OSM building
bpolys = [(bbox(b['p']), b['p']) for b in bld]
def in_bld(x, z):
    for bb, P in bpolys:
        if bb[0] <= x <= bb[1] and bb[2] <= z <= bb[3] and pip(x, z, P): return True
    return False
def near_seg(x, z):
    best = None
    for (a, b, w) in seggrid.get((int(math.floor(x / G)), int(math.floor(z / G))), []):
        d = segdist(x, z, a, b)
        if best is None or d < best[0]: best = (d, a, b, w)
    return best
seen_pts = []
nA = 0
for st, num, x, z in ADDR:
    if not in_area(x, z, -20) or in_bld(x, z): continue
    if any(abs(px - x) < 4 and abs(pz - z) < 4 for px, pz in seen_pts): continue
    seen_pts.append((x, z))
    ns = near_seg(x, z)
    rot = math.atan2(ns[2][1] - ns[1][1], ns[2][0] - ns[1][0]) if ns else 0
    for w, d in ((12 + random.random() * 3, 11 + random.random() * 3), (10, 9), (8, 8)):
        rad = math.hypot(w, d) / 2 * 0.85
        if h_ok(x, z, rad) and all(road_clear(cx, cz, 1.2) for cx, cz in corners(x, z, w, d, rot)):
            houses.append([round(x, 1), round(z, 1), round(w, 1), round(d, 1), round(rot, 3), 1 if random.random() < 0.3 else 2, 1 if random.random() < 0.5 else 0, random.randint(0, 7)])
            h_add(x, z, rad); nA += 1; break
print('houses at real addresses', nA)
NO = {'park', 'pitch', 'school', 'playground', 'cemetery', 'forest', 'kindergarten', 'dog_park', 'water', 'swimming_pool', 'grass', 'garden', 'village_green', 'recreation_ground', 'college', 'hospital', 'sand', 'scrub', 'farmland', 'meadow', 'grassland'}
res_polys = [l for l in land if l['k'] in ('residential',)]
ind_polys = [l for l in land if l['k'] in ('industrial', 'commercial', 'retail')]

for r in roads:
    if r['k'] != 'minor_road' and r['d'] not in ('living_street',): continue
    if r['d'] == 'service': continue
    P = r['p']
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 14: continue
        ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        nx, nz = -uz, ux
        rot = math.atan2(uz, ux)
        s = 8 + random.random() * 4
        while s < L - 8:
            for side in (1, -1):
                w = 11 + random.random() * 5; d = 10 + random.random() * 5
                big = random.random() < 0.05
                if big: w, d = 20 + random.random() * 6, 14 + random.random() * 4
                off = r['w'] / 2 + 6 + random.random() * 3 + d / 2
                x = a[0] + ux * s + nx * off * side; z = a[1] + uz * s + nz * off * side
                if not in_area(x, z, -20): continue
                if not any(rp['b'][0] <= x <= rp['b'][1] and rp['b'][2] <= z <= rp['b'][3] and pip(x, z, rp['p']) for rp in res_polys): continue
                rad = math.hypot(w, d) / 2 * 0.92
                if not h_ok(x, z, rad): continue
                if not all(road_clear(cx, cz, 1.5) for cx, cz in corners(x, z, w, d, rot)): continue
                if kinds_at(x, z) & NO: continue
                floors = 3 + random.randint(0, 1) if big else (1 if random.random() < 0.3 else 2)
                roof = 0 if big else (1 if random.random() < 0.5 else 0)   # 1 = pitched tile roof
                houses.append([round(x, 1), round(z, 1), round(w, 1), round(d, 1), round(rot, 3), floors, roof, random.randint(0, 7)])
                h_add(x, z, rad)
            s += 15 + random.random() * 6

# industrial / commercial blocks
for ip in ind_polys:
    b = ip['b']
    x = b[0] + 20
    while x < b[1] - 15:
        z = b[2] + 20
        while z < b[3] - 15:
            w, d = 24 + random.random() * 14, 18 + random.random() * 10
            if pip(x, z, ip['p']) and in_area(x, z, -20) and h_ok(x, z, math.hypot(w, d) / 2 * .9) and all(road_clear(cx, cz, 2) for cx, cz in corners(x, z, w, d, 0)):
                houses.append([round(x, 1), round(z, 1), round(w, 1), round(d, 1), 0, 3, 2, random.randint(0, 7)])
                h_add(x, z, math.hypot(w, d) / 2 * .9)
            z += 42
        x += 46

# synthetic addresses where the address registry has none: street names of the nearest named road
if len(ADDR) < 40:
    named = [r for r in roads if r['n']]
    pts = [(h[0], h[1]) for h in houses] + [((bbox(b['p'])[0] + bbox(b['p'])[1]) / 2, (bbox(b['p'])[2] + bbox(b['p'])[3]) / 2) for b in bld if len(b['p']) >= 3]
    random.shuffle(pts); pts = [p for p in pts if in_area(p[0], p[1], -30)][:400]
    for x, z in pts:
        best = None
        for r in named:
            P = r['p']
            for i in range(len(P) - 1):
                d = segdist(x, z, P[i], P[i + 1])
                if d < 60 and (best is None or d < best[0]): best = (d, r['n'])
        ADDR.append([best[1] if best else 'בית ב' + CITYNAME if not CITYNAME.startswith('בית') else CITYNAME, '', round(x, 1), round(z, 1)])
    print('synthetic addresses', len(ADDR))

# ------- trees ----------
trees = []
for l in land:
    if l['k'] in ('park', 'forest', 'garden', 'village_green', 'cemetery', 'recreation_ground', 'dog_park', 'playground') :
        b = l['b']; n = int(min(l['a'] / (180 if l['k'] == 'forest' else 320), 400))
        for _ in range(n):
            x = b[0] + random.random() * (b[1] - b[0]); z = b[2] + random.random() * (b[3] - b[2])
            if in_area(x, z, 300) and pip(x, z, l['p']) and road_clear(x, z, 2) and h_ok(x, z, 1.5):
                trees.append([round(x, 1), round(z, 1), round(1.4 + random.random() * 1.6, 1), 1 if random.random() < 0.15 else 0])
# yard trees & street palms
for hs in houses[:]:
    if hs[6] == 2 or random.random() < 0.2: continue
    x, z, w, d, rot = hs[:5]
    c, s_ = math.cos(rot), math.sin(rot)
    for sx in (-1, 1):
        if random.random() < 0.3: continue
        lx, lz = sx * (w / 2 + 3), (random.random() - .5) * d
        tx, tz = x + lx * c - lz * s_, z + lx * s_ + lz * c
        if road_clear(tx, tz, 2) and h_ok(tx, tz, 1.2):
            trees.append([round(tx, 1), round(tz, 1), round(1.2 + random.random(), 1), 1 if random.random() < 0.3 else 0])
for r in roads:
    if r['k'] != 'major_road': continue
    P = r['p']
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]; L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 20: continue
        ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        s = 10
        while s < L - 10:
            for side in (1, -1):
                off = r['w'] / 2 + 4
                x = a[0] + ux * s - uz * off * side; z = a[1] + uz * s + ux * off * side
                if in_area(x, z) and road_clear(x, z, 1.5) and h_ok(x, z, 1.5):
                    trees.append([round(x, 1), round(z, 1), 1.6, 1])
            s += 28

# ------- output ----------
def flat(P, m=0): return [round(v, 1) for pt in P for v in pt]
R = [[r['w'], r['k'][0] + (r['d'] or '')[:4], r['n'], r['o'], flat(r['p'])] for r in roads]
PA = [flat(p['p']) for p in paths if any(in_area(x, z, 50) for x, z in p['p'])]
LA = [[l['k'], flat(l['p'])] for l in land if l['k'] not in ('earth',)]
BL = [[b['h'], flat(b['p'])] for b in bld]
POI = [[p['n'], p['k'], round(p['x'], 1), round(p['z'], 1)] for p in pois if p['k'] in ('school', 'supermarket', 'townhall', 'library', 'community_centre', 'place_of_worship', 'post_office', 'pharmacy', 'fuel', 'park', 'stadium', 'sports_centre', 'kindergarten', 'mall', 'police', 'fire_station', 'clinic', 'hospital', 'cafe', 'restaurant', 'fast_food')]
data = {'addr': ADDR, 'area': [AX0, AX1, AZ0, AZ1], 'roads': R, 'paths': PA, 'land': LA, 'bld': BL, 'houses': houses, 'trees': trees, 'pois': POI}
s = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
open(OUT, 'w').write(s)
print('roads', len(R), 'paths', len(PA), 'land', len(LA), 'bld', len(BL), 'houses', len(houses), 'trees', len(trees), 'pois', len(POI), 'bytes', len(s.encode()))
from collections import Counter
print(Counter(l[0] for l in LA).most_common(30))
