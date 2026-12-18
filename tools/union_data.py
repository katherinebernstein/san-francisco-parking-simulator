#!/usr/bin/env python3
"""Compile the Union Street study block from DataSF. Python 3.9+, standard library.

Run from any working directory. No network access needed by the game.
"""

import json
import math
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen


CNN = "12852000"   # Street Centerline Network number for Union, Mason–Taylor
OUT = Path(__file__).resolve().parents[1] / "public" / "data" / "union.json"
KINDS = {
    "Residential Permit Parking": "permit",
    "No Parking": "noParking",
    "Transit Vehicle Loading": "transit",
    "Driveways & Curb Ramps": "driveway",
}


def rows(table, select, where):
    params = urlencode({"$where": where, "$select": select, "$limit": 1000})
    with urlopen(f"https://data.sfgov.org/resource/{table}.json?{params}", timeout=35) as response:
        result = json.load(response)
    if len(result) == 1000 or not result:
        raise ValueError(f"Check record count for {table}: {len(result)}")
    return result


def axes(taylor, mason):
    """Rotate local WGS84 meters. X goes downhill and positive Z points right."""
    phi = math.radians((taylor[1]+mason[1])/2)
    e2 = 6.69437999014e-3
    n = 1 - e2 * math.sin(phi)**2
    radius = 6378137 / math.sqrt(n)
    mx = math.radians(radius * math.cos(phi))
    my = math.radians(radius * (1-e2) / n)
    dx, dy = (mason[0]-taylor[0])*mx, (mason[1]-taylor[1])*my
    length = math.hypot(dx, dy)

    def local(point):
        east, north = (point[0]-taylor[0])*mx, (point[1]-taylor[1])*my
        return (east*dx+north*dy)/length, (east*dy-north*dx)/length
    return length, local


def profile(nodes, contours, local, length):
    # Both the contour heights and elevation_sfcd_ft use San Francisco City Datum.
    top = float(nodes[0]["elevation_sfcd_ft"])
    bottom = float(nodes[1]["elevation_sfcd_ft"])
    samples = [(0, top), (length, bottom)]
    for row in contours:
        geometry = row["the_geom"]
        parts = geometry["coordinates"]
        if geometry["type"] == "LineString":
            parts = [parts]
        for part in parts:
            # Find the exact intersection of the street axis z=0 and this isoline.
            x, z = local(part[0])
            for point in part[1:]:
                u, v = local(point)
                if (z > 0) != (v > 0):
                    cross = x - z*(u-x)/(v-z)
                    if 0 < cross < length:
                        samples.append((cross, float(row["elevation"])))
                x, z = u, v
    result = [dict(x=round(x, 2), y=round((height-top)*.3048, 3))
              for x, height in sorted(samples)]
    # A change of datum here could silently turn the whole block into a ramp.
    if len(result) != 12 or not all(a["x"] < b["x"] and a["y"] > b["y"]
                                   for a, b in zip(result, result[1:])):
        raise ValueError("Unexpected Union Street height profile, check the elevation sources")
    return result


def frontages(features, local, length):
    result = []
    for f in features:
        for polygon in f["shape"]["coordinates"]:
            ring = [local(pt) for pt in polygon[0][:-1]]
            z = min((p[1] for p in ring), key=abs)
            # Limit this layer to nearby street-facing buildings. Use the first
            # 2.5 m of the footprint for the façade span, ignoring rear wings.
            near = [x for x, v in ring if abs(v-z) <= 2.5]
            x0, x1 = min(near), max(near)
            if abs(z) >= 15 or not 0 < x0 < x1 < length:
                continue
            points = [[round(x, 2), round(v, 2)] for x, v in ring]
            result.append(dict(
                id=f["sf16_bldgid"], x0=round(x0, 2), x1=round(x1, 2), z=round(z, 2),
                height=round(float(f["hgt_median_m"]), 2), side=1 if z > 0 else -1,
                depth=round(max(abs(v-z) for x, v in ring), 2), footprint=points))
    return sorted(result, key=lambda r: (r["side"], r["x0"]))


def zones(features, local):
    result = []
    for row in features:
        vertices = sorted(local(p) for p in row["shape"]["coordinates"])
        points = [[round(x, 2), round(z, 2)] for x, z in vertices]
        z = round(sum(v for _, v in vertices) / len(vertices), 2)
        result.append(dict(x0=points[0][0], x1=points[-1][0], z=z,
                           side=1 if z > 0 else -1,
                           kind=KINDS[row["cz_primary_curb_policy"]], points=points))
    return sorted(result, key=lambda r: (r["side"], r["x0"]))


def nearby(points, local, length, label):
    result = []
    for point in points:
        x, z = local(point["shape"]["coordinates"])
        if -15 <= x <= length+15 and abs(z) <= 18:
            result.append(dict(x=round(x, 2), z=round(z, 2), legend=point[label]))
    return sorted(result, key=lambda p: (p["x"], p["z"], p["legend"]))


def control(x, signs, signals):
    if any(abs(p["x"]-x) < 3 and p["legend"] == "SIGNAL" for p in signals):
        return "signal"
    if any(abs(p["x"]-x) < 12 and p["legend"] == "ALL WAY" for p in signs):
        return "allWayStop"
    return "unknown"


def compile_block():
    street, = rows("3psu-pn9h", "f_st,t_st,f_node_cnn,t_node_cnn,line", f"cnn='{CNN}' AND active")
    if (street["t_st"], street["f_st"]) != ("TAYLOR ST", "MASON ST"):
        raise ValueError("Union centerline orientation changed")
    mason, taylor = street["line"]["coordinates"]
    length, local = axes(taylor, mason)
    ids = [str(int(float(street[k]))) for k in ("t_node_cnn", "f_node_cnn")]
    axis = f"LINESTRING({taylor[0]} {taylor[1]},{mason[0]} {mason[1]})"
    box = "within_box(shape,37.80023,-122.41435,37.79962,-122.41221)"
    queries = {
        "nodes": ("vd6w-dq8r", "cnn,elevation_sfcd_ft", f"cnn in ({','.join(ids)})"),
        "contours": ("6d73-6c4f", "elevation,the_geom", f"intersects(the_geom,'{axis}')"),
        "buildings": ("ynuv-fyni", "sf16_bldgid,hgt_median_m,shape",
                      "intersects(shape,'POLYGON((-122.41432 37.79922,-122.41227 37.79922,"
                      "-122.41227 37.80063,-122.41432 37.80063,-122.41432 37.79922))')"),
        "curbs": ("atn5-adnf", "cz_primary_curb_policy,shape", f"street_cnn='{CNN}'"),
        "trees": ("tkzw-k3nq", "latitude,longitude,species",
                  f"cnn='{CNN}' AND longitude IS NOT NULL AND latitude IS NOT NULL"),
        "signs": ("m48z-6ji4", "legend,shape", f"cnn='{CNN}' AND active='1'"),
        "corners": ("m48z-6ji4", "legend,shape", f"{box} AND status_code='IS' AND "
                    "legend in ('ALL WAY','STOP','MUNI LOCAL (FLAG) BLUE','CABLE CAR STOP')"),
        "signals": ("ybh5-27n2", "type,shape", box),
        "stops": ("i28k-bkz6", "stopname,shape", box),
    }
    with ThreadPoolExecutor(max_workers=4) as pool:
        pending = {key: pool.submit(rows, *q) for key, q in queries.items()}
        data = {key: job.result() for key, job in pending.items()}
    nodes = sorted(data["nodes"], key=lambda n: ids.index(n["cnn"]))
    road = profile(nodes, data["contours"], local, length)
    corners = nearby(data["corners"], local, length, "legend")
    signals = nearby(data["signals"], local, length, "type")

    trees = []
    for tree in data["trees"]:
        x, z = local((float(tree["longitude"]), float(tree["latitude"])))
        trees.append(dict(x=round(x, 2), z=round(z, 2),
                          species=tree["species"].split(" :: ")[-1]))

    # Duplicate sign IDs at one coordinate can refer to the same sign face.
    signs = []
    for sign in data["signs"]:
        x, z = local(sign["shape"]["coordinates"])
        record = dict(x=round(x, 2), z=round(z, 2), legend=sign["legend"])
        if record not in signs:
            signs.append(record)

    return dict(
        length=road[-1]["x"], profile=road,
        intersections=[dict(name="Taylor St", z=0, control=control(0, corners, signals), **road[0]),
                       dict(name="Mason St", z=0, control=control(length, corners, signals), **road[-1])],
        intersectionSigns=corners,
        muniStops=nearby(data["stops"], local, length, "stopname"),
        buildings=frontages(data["buildings"], local, length),
        curbs=zones(data["curbs"], local),
        trees=sorted(trees, key=lambda p: p["x"]),
        signs=sorted(signs, key=lambda p: p["x"]),
        origin=taylor, cnn=CNN)


if __name__ == "__main__":
    block = compile_block()
    OUT.parent.mkdir(exist_ok=True, parents=True)
    OUT.write_text(json.dumps(block, separators=(",", ":"), allow_nan=False) + "\n")
    print(OUT, {k: len(block[k]) for k in ("profile", "buildings", "curbs", "trees", "signs")})
