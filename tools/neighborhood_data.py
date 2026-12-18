#!/usr/bin/env python3
"""Build the five offline street networks from DataSF using Python 3.9+."""
import json
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from statistics import mean
from urllib.parse import urlencode
from urllib.request import urlopen

from union_data import axes, OUT, KINDS

OUTPUT = OUT.with_name("neighborhoods.json")
POLICIES = {
    **KINDS,
    'General Parking': 'general', 'Commercial Loading': 'loading',
    'General/Passenger Loading': 'passenger', 'Accessible Parking': 'accessible',
    'Special Use': 'special', 'Bike Parking': 'special',
}

# Local street axes, in meters. Heights, gaps, junctions and directions come
# from the centerlines below. Two parallel carriageways share one game road.
# The original chapter retains the Taylor / Union origin and block sizes.
MAPS = {
    1: dict(
        bounds=(37.8049, -122.421, 37.7964, -122.405),
        base=('TAYLOR', 'MASON', 'UNION'),
        x={'HYDE': -441, 'LEAVENWORTH': -294, 'JONES': -147, 'ROACH': -41,
           'TAYLOR': 0, 'JANSEN': 73, 'MASON': 147, 'POWELL': 294,
           'STOCKTON': 441, 'GRANT': 588},
        z={'CHESTNUT': -420, 'LOMBARD': -315, 'GREENWICH': -210,
           'VALPARAISO': -157, 'FILBERT': -105, 'UNION': 0, 'GREEN': 105},
        parks=[('Washington Square', 294, 441, -105, 0)]),
    2: dict(
        bounds=(37.7596, -122.4375, 37.749, -122.417),
        base=('CASTRO', 'MISSION', '21ST'),
        x={'CASTRO': 0, 'NOE': 196, 'SANCHEZ': 392, 'BLANCHE': 442,
           'VICKSBURG': 490, 'NELLIE': 537, 'CHURCH': 588, 'CHATTANOOGA': 686,
           'DOLORES': 790, 'QUANE': 846, 'FAIR OAKS': 893, 'AMES': 940,
           'GUERRERO': 991, 'SAN JOSE': 1124, 'VALENCIA': 1187,
           'BARTLETT': 1285, 'MISSION': 1383},
        z={'21ST': 0, 'HILL': 89, '22ND': 178, 'ALVARADO': 267,
           '23RD': 356, 'ELIZABETH': 445, '24TH': 534},
        door=('MISSION', '21ST', '2534 MISSION ST'), parks=[]),
    3: dict(
        bounds=(37.781, -122.441, 37.772, -122.418),
        base=('DIVISADERO', 'FRANKLIN', 'FULTON'),
        x={'DIVISADERO': 0, 'SCOTT': 149, 'PIERCE': 296, 'STEINER': 442,
           'FILLMORE': 589, 'WEBSTER': 739, 'BUCHANAN': 882, 'LAGUNA': 1029,
           'OCTAVIA': 1180, 'GOUGH': 1323, 'FRANKLIN': 1469},
        z={'FULTON': 0, 'BIRCH': 52, 'GROVE': 105, 'IVY': 157,
           'HAYES': 210, 'LINDEN': 262, 'FELL': 315},
        door=('DIVISADERO', 'HAYES', '560 DIVISADERO ST'),
        parks=[('Alamo Square', 149, 442, 0, 210),
               # Above Linden the open street adjoins the green. Below
               # Linden the northbound Octavia lane runs along its east.
               ('Patricia’s Green', 1170.24, 1191.08, 210, 262),
               ('Patricia’s Green', 1160.75, 1170.24, 262, 315)]),
    4: dict(
        bounds=(37.8049, -122.44, 37.7917, -122.428),
        base=('STEINER', 'BUCHANAN', 'CHESTNUT'),
        x={'STEINER': 0, 'FILLMORE': 147, 'WEBSTER': 293, 'BUCHANAN': 440},
        z={'CHESTNUT': 0, 'MAGNOLIA': 52, 'LOMBARD': 110, 'MOULTON': 157,
           'GREENWICH': 210, 'PIXLEY': 262, 'FILBERT': 314, 'UNION': 419,
           'GREEN': 524, 'VALLEJO': 629, 'BROADWAY': 737, 'PACIFIC': 840},
        door=('FILLMORE', 'GREENWICH', '3199 FILLMORE ST'), parks=[]),
    5: dict(
        bounds=(37.7972, -122.4169, 37.788, -122.403),
        base=('JONES', 'GRANT', 'WASHINGTON'),
        x={'JONES': 0, 'TAYLOR': 147, 'SPROULE': 212, 'CUSHMAN': 212,
           'MASON': 293, 'WETMORE': 366, 'CODMAN': 406, 'POWELL': 440,
           'JOICE': 513, 'STOCKTON': 587, 'SPOFFORD': 640,
           'WAVERLY': 682, 'GRANT': 729},
        z={'WASHINGTON': 0, 'CLAY': 99, 'PLEASANT': 149, 'SACRAMENTO': 198,
           'CALIFORNIA': 303, 'PINE': 410},
        door=('WAVERLY', 'CLAY', '28 WAVERLY PL'),
        parks=[('Huntington Park', 147, 212, 198, 303)]),
}


def rows(table, fields, where):
    url = 'https://data.sfgov.org/resource/' + table + '.json?' + urlencode({
        '$where': where, '$select': fields, '$limit': 50000})
    with urlopen(url, timeout=90) as response:
        records = json.load(response)
    if not 0 < len(records) < 50000:
        raise ValueError(f"Check {table} record count: {len(records)}")
    return records


def node(row, which):
    return int(float(row[which + '_node_cnn']))


def label(name):
    return name.lower() if name[0].isdigit() else name.title()


def curblines(parts, curbs, local, scale, size):
    zones = []
    for cnn in parts:
        for row in curbs[cnn]:
            pts = [local(pt) for pt in row['shape']['coordinates']]
            side = 1 if sum(p[1] for p in pts) > 0 else -1
            a = max(0, round(min(pts)[0] * scale, 2))
            b = min(size, round(max(pts)[0] * scale, 2))
            if a < b:
                zones.append([side, a, b, POLICIES[row['cz_primary_curb_policy']]])
    return sorted(zones)


def ends(block):
    x, z, length = block['x'], block['z'], block['length']
    return (x, z), ((x, z + length) if block['vertical'] else (x + length, z))


def connected(blocks, anchor):
    """Keep only directions reachable from dinner with a return trip.

    The finite map has one-way exits at some corners. Compute the strongly
    connected component of directed lanes, disallowing mid-junction U-turns.
    """
    outgoing, heights = defaultdict(list), {}
    lanes = {}
    for i, block in enumerate(blocks):
        a, b = ends(block)
        for q, h in zip([a, b], block['heights']):
            if heights.setdefault(q, h) != h:
                raise ValueError(f"Elevation mismatch at {q}")
        for d, u, v in [(1, a, b), (-1, b, a)]:
            if block['oneWay'] != -d:
                lanes[i, d] = v
                outgoing[u].append((i, d))
    forward, reverse = defaultdict(set), defaultdict(set)
    for key, end in lanes.items():
        for turn in outgoing[end]:
            if turn[0] != key[0]:
                forward[key].add(turn)
                reverse[turn].add(key)

    def reach(edges):
        stack = [anchor]
        seen = set(stack)
        while stack:
            new = edges[stack.pop()] - seen
            seen.update(new)
            stack.extend(new)
        return seen

    kept = reach(forward) & reach(reverse)
    if len(kept) < .9 * len(lanes):
        raise ValueError("Unexpected street closures. Review the one-way network.")
    result = []
    for i, block in enumerate(blocks):
        directions = {d for d in (-1, 1) if (i, d) in kept}
        if directions:
            if block['oneWay'] != sum(directions):
                block['sourceOneWay'] = block['oneWay']
            block['oneWay'] = sum(directions)
            result.append(block)
    return result


def crossings(contours, origin, local, size, scale):
    """Five-foot contour crossings of the horizontal street axis."""
    for row in contours:
        geom = row['the_geom']
        parts = geom['coordinates']
        if geom['type'] == 'LineString':
            parts = [parts]
        for part in parts:
            x, z = local(part[0])
            for point in part[1:]:
                u, v = local(point)
                if (z > 0) != (v > 0):
                    at = (x - z*(u-x)/(v-z)) * scale
                    if 0 < at < size:
                        yield at, (float(row['elevation']) - origin) * .3048
                x, z = u, v


def add_profiles(blocks, pos, origin):
    # Resolve changes of pitch on steep streets. On the Lombard switchbacks
    # a straight chord crosses retaining walls and gardens, so skip that one.
    steep = []
    lines = []
    for block in blocks:
        y0, y1 = block['heights']
        if (abs(y1-y0) < .1 * block['length'] or
                block['name'] == 'Lombard' and block['fromStreet'] == 'Hyde'):
            continue
        points = [pos[q] for q in ends(block)]
        steep.append((block, points))
        lines.append('(' + ','.join(f'{x:.9f} {z:.9f}' for x, z in points) + ')')
    if not lines:
        return
    geom = 'MULTILINESTRING(' + ','.join(lines) + ')'
    contours = rows('6d73-6c4f', 'elevation,the_geom', f"intersects(the_geom,'{geom}')")
    for block, points in steep:
        size = block['length']
        length, local = axes(*points)
        y0, y1 = block['heights']
        lo, hi = (6.1, size-7.42) if block['vertical'] else (7.42, size-6.1)
        samples = sorted(crossings(contours, origin, local, size, size / length))
        if len(samples) < 3:
            continue
        # Smooth survey noise over a car length on either side. Redistribute
        # the rise across the road between junctions. Forcing it all into
        # the first and last sample would put artificial cliffs at corners.
        samples = [(0, y0)] + samples + [(size, y1)]

        def y(x):
            for (a, h), (b, k) in zip(samples, samples[1:]):
                if b >= x:
                    return h + (k-h)*(x-a)/(b-a)

        def smooth(x):
            return mean(y(x+j) for j in range(-5, 6))

        left, right = smooth(lo), smooth(hi)
        if (right-left) * (y1-y0) <= 0:
            continue
        steps = max(2, round((hi-lo)/7))
        profile = [dict(x=0, y=y0)]
        for i in range(1, steps):
            x = lo + i * (hi-lo) / steps
            height = smooth(x) + (y0-left)*(1-i/steps) + (y1-right)*i/steps
            profile.append(dict(x=round(x, 2), y=round(height, 3)))
        profile.append(dict(x=size, y=y1))
        # Flat-to-steep seams and contour noise can introduce spikes. Fall
        # back to the endpoint interpolation for suspect or reversed slopes.
        direction = 1 if y1 > y0 else -1
        grades = [direction * (b['y']-a['y']) / (min(hi, b['x'])-max(lo, a['x']))
                  for a, b in zip(profile, profile[1:])]
        if 0 <= min(grades) and max(grades) <= .35:
            block['profile'] = profile


def compile_map(n, spec, heights, addresses):
    bounds = ','.join(map(str, spec['bounds']))
    roads = rows('3psu-pn9h', 'cnn,line,f_node_cnn,t_node_cnn,street,oneway,layer',
                 f'within_box(line,{bounds}) AND active')
    curbs = defaultdict(list)
    for row in rows('atn5-adnf', 'street_cnn,cz_primary_curb_policy,shape',
                    f'within_box(shape,{bounds})'):
        if row.get('street_cnn'):
            curbs[int(row['street_cnn'])].append(row)
        else:
            curbs[None].append(row)

    points, streets = {}, defaultdict(set)
    for road in roads:
        for which, i in [('f', 0), ('t', -1)]:
            k = node(road, which)
            points[k] = road['line']['coordinates'][i]
            streets[k].add(road['street'])
    left, right, top = spec['base']

    def corner(name):
        return next(k for k, names in streets.items() if {top, name} <= names)

    _, project = axes(points[corner(left)], points[corner(right)])
    xy = {k: project(v) for k, v in points.items()}
    origin = heights[corner(left)] if n == 1 else 0
    xs, zs = spec['x'], spec['z']

    def inside(k):
        x, z = xy[k]
        return min(xs.values())-8 <= x <= max(xs.values())+8 and min(zs.values())-8 <= z <= max(zs.values())+8

    # Select surface roads with both ends inside the map. Tunnel centerlines,
    # stairways, paper streets and park paths do not create junctions.
    segments, incident = defaultdict(list), defaultdict(set)
    for road in roads:
        name = road['street']
        a, b = node(road, 'f'), node(road, 't')
        if road['layer'] != 'STREETS' or name not in xs and name not in zs:
            continue
        if inside(a) and inside(b):
            segments[name].append((a, b, road))
            incident[a].add(name)
            incident[b].add(name)

    # One shared junction for each street pair, also where separate carriageways
    # or offset alley mouths create two nearby records in the source.
    nodes = defaultdict(list)
    for k, names in incident.items():
        for h in names & zs.keys():
            for v in names & xs.keys():
                nodes[xs[v], zs[h]].append(k)
    pos = {q: tuple(map(mean, zip(*(points[k] for k in ids)))) for q, ids in nodes.items()}
    height = {q: round((mean(heights[k] for k in ids) - origin) * .3048, 3)
              for q, ids in nodes.items()}
    snapped = {k: q for q, ids in nodes.items() for k in ids}

    blocks, door = [], None
    for name in list(xs) + list(zs):
        vert = name in xs
        dim = int(vert)
        pairs = sorted((snapped[k], cross) for k, names in incident.items() if name in names
                       for cross in names & (zs if vert else xs).keys())
        junctions = list(dict(pairs).items())
        for (start, h0), (end, h1) in zip(junctions, junctions[1:]):
            # Closed or interrupted despite the municipal centerlines. Greenwich
            # has steps below Hyde and a closure to through traffic near Powell.
            # The Octavia Open Street closes the link along Patricia's Green.
            if (n, name, h0) in {(1, 'GREENWICH', 'HYDE'), (1, 'GREENWICH', 'MASON'),
                                 (3, 'OCTAVIA', 'HAYES')}:
                continue
            lo, hi = start[dim], end[dim]
            size = hi - lo
            pieces = []
            for a, b, row in segments[name]:
                u = snapped.get(a, xy[a])[dim]
                v = snapped.get(b, xy[b])[dim]
                first, last = max(min(u, v), lo), min(max(u, v), hi)
                if first >= last:
                    continue
                direction = {'B': 0, 'F': 1, 'T': -1}[row['oneway']] * (1 if v > u else -1)
                pieces.append((first, last, direction, int(row['cnn'])))
            # Check every sub-interval. A gap marks an interrupted road.
            cuts = sorted({lo, hi} | {t for p in pieces for t in p[:2]})
            legal = {-1, 1}
            for a, b in zip(cuts, cuts[1:]):
                allowed = {d for u, v, d, _ in pieces if u <= a and v >= b}
                if 0 not in allowed:
                    legal &= allowed
            if not legal:
                continue
            length, local = axes(pos[start], pos[end])
            ids = sorted({p[3] for p in pieces})
            record = dict(name=label(name), x=start[0], z=start[1], vertical=vert,
                          length=size, heights=[height[start], height[end]], cnn=ids,
                          oneWay=sum(legal), fromStreet=label(h0), toStreet=label(h1),
                          curbs=curblines(ids, curbs, local, size / length, size))
            # The single CNN is bidirectional, but the two-way approach from
            # Webster ends at the garage apron. Signs at Fillmore prohibit
            # entering from the west. Only westbound traffic can go through.
            if n == 4 and ids == [9408000]:
                record['oneWay'] = -1
                record['oneWayEnd'] = 92.49
            if len(nodes[start]) > 1 or len(nodes[end]) > 1:
                record['nodeCounts'] = [len(nodes[start]), len(nodes[end])]
            if not record['curbs']:
                # Fulton at Buchanan has curb records without a CNN. Use
                # parallel lines with both endpoints close to this centerline.
                nearby = []
                for row in curbs[None]:
                    pts = [local(p) for p in row['shape']['coordinates']]
                    if (all(0 <= x <= length and abs(z) <= 13 for x, z in pts)
                            and abs(pts[0][0] - pts[-1][0]) > 3 * abs(pts[0][1] - pts[-1][1])):
                        nearby.append(row)
                record['curbs'] = curblines([None], {None: nearby}, local, size / length, size)
            if n != 1 and (name, h0) == spec['door'][:2]:
                along, side = local(addresses[spec['door'][2]])
                door = dict(block=0, at=round(along * size / length, 2), side=1 if side > 0 else -1)
                blocks.insert(0, record)
            else:
                blocks.append(record)
    parks = [dict(name=name, x0=x0, x1=x1, z0=z0, z1=z1)
             for name, x0, x1, z0, z1 in spec['parks']]
    if n == 1:
        original = json.loads(OUT.with_name('district.json').read_text())
        union = json.loads(OUT.read_text())
        original.append(dict(name='Union', x=0, z=0, length=147, vertical=False,
                             heights=[0, union['profile'][-1]['y']]))
        old = {(b['name'], b['x'], b['z']) for b in original}
        for block in original:
            block['oneWay'] = -1 if block['name'] == 'Grant' or (
                block['name'] == 'Filbert' and block['x'] == 441) else 0
        blocks = original + [b for b in blocks if (b['name'], b['x'], b['z']) not in old]
    elif not door or not 10 <= door['at'] <= blocks[0]['length']-10:
        raise ValueError(f"Check restaurant position in chapter {n}")
    if n == 1:
        anchor = next((i, 1) for i, b in enumerate(blocks)
                      if b['name'] == 'Union' and b['x'] == 294)
    else:
        anchor = (0, blocks[0]['oneWay'] or door['side'])
    blocks = connected(blocks, anchor)
    if n == 1:
        blocks = [b for b in blocks if (b['name'], b['x'], b['z']) not in old]
    add_profiles(blocks, pos, origin)
    result = dict(blocks=blocks, parks=parks, originSfcdM=round(origin * .3048, 6))
    if door:
        result['door'] = door
    return result


def build():
    heights = {int(r['cnn']): float(r['elevation_sfcd_ft']) for r in rows(
        'vd6w-dq8r', 'cnn,elevation_sfcd_ft', 'elevation_sfcd_ft IS NOT NULL')}
    addresses = {r['address']: r['point']['coordinates'] for r in rows(
        '3mea-di5p', 'address,point,cnn',
        "address IN ('2534 MISSION ST','560 DIVISADERO ST','3199 FILLMORE ST',"
        "'28 WAVERLY PL','20 WAVERLY PL','30 WAVERLY PL')")}
    if '28 WAVERLY PL' not in addresses:
        addresses['28 WAVERLY PL'] = tuple(.2*a + .8*b for a, b in zip(
            addresses['20 WAVERLY PL'], addresses['30 WAVERLY PL']))
    with ThreadPoolExecutor(max_workers=5) as pool:
        jobs = {n: pool.submit(compile_map, n, spec, heights, addresses) for n, spec in MAPS.items()}
        return {n: job.result() for n, job in jobs.items()}


if __name__ == '__main__':
    networks = build()
    for n, data in networks.items():
        print(n, len(data['blocks']), data.get('door'))
    OUTPUT.write_text(json.dumps(networks, separators=(',', ':'), allow_nan=False) + '\n')
