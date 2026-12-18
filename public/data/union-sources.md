# Union Street · Taylor to Mason

San Francisco Parking Simulator uses a local snapshot of City and County of San Francisco data collected December 17, 2026 (Pacific). All nine DataSF datasets below identify the [Open Data Commons Public Domain Dedication and License](https://opendatacommons.org/licenses/pddl/1-0/). The playable scene is an adaptation of those records. The city has not endorsed this game.

| Local layer | Source and method |
| --- | --- |
| Street axis and intersections | [Streets – Active and Retired](https://data.sfgov.org/d/3psu-pn9h), active Union segment 12852000, reversed for downhill travel |
| Road elevation | [Street Nodes](https://data.sfgov.org/d/vd6w-dq8r), intersection elevations from 2023 lidar, and [Elevation Contours](https://data.sfgov.org/d/rnbg-2qxw), underlying [five-foot contours](https://data.sfgov.org/api/views/6d73-6c4f.json) |
| Buildings | [Building Footprints](https://data.sfgov.org/d/ynuv-fyni), exterior rings and estimated median heights, partly derived from a 2010 city model |
| Curb sections | [SFMTA Digital Curb](https://www.sfmta.com/digital-curb), [primary categories](https://data.sfgov.org/api/views/atn5-adnf.json), 43 mapped sections |
| Trees | [Street Tree Inventory](https://data.sfgov.org/d/tkzw-k3nq), 10 trees with coordinates, omitting one unlocated record |
| Signs | [Street Signs](https://data.sfgov.org/d/m48z-6ji4), one unique midblock legend plus nearby stop, all-way, Muni flag and cable car signs |
| Junction controls and stops | [Traffic Signals](https://data.sfgov.org/d/ybh5-27n2), stop signs above and [Muni Stops](https://data.sfgov.org/d/i28k-bkz6) |

## Geometry

The origin is the center of Taylor and Union, stored as longitude and latitude. Local coordinates are in meters. Positive X goes east down Union, Y points up and positive Z points south toward the passenger side. The Taylor and Mason intersection centers are 147 m apart horizontally, with a 15.342 m elevation difference. Each of the ten interior road samples marks a contour crossing in San Francisco City Datum. The surface between samples is interpolated.

Each of the 23 building records has a projected outer footprint. The approximate frontage spans the vertices within 2.5 m of its nearest point to the street. The depth is the maximum extent perpendicular to the street. One south-side wing near X = 77 m is set back from its main frontage. The data contains no photographic materials.

The measurements come from separate surveys. Upper-floor bay windows may overhang sidewalks. Trees may fall near curb lines. Some sign and transit stop coordinates are administrative midpoints. In particular the midblock permit sign is mapped to the center of the roadway, so the scene must choose its mounting point at the sidewalk. Curb labels describe primary categories only. Temporary notices, empty spaces, traffic and the parking verdict are game design choices. Use posted signs for actual parking.

## North Beach and Russian Hill

The 20 additional segments in district.json use Streets, Street Nodes and Digital Curb. The game adapts the streets to a grid with 147 m by 105 m blocks and interpolates grades. The Powell and Columbus closures and eastbound Filbert closure beyond Stockton are staged. [Original Joe’s](https://www.originaljoes.com/north-beach) faces Washington Square at 601 Union Street. Its corner façade draws on [architectural reference photos](https://www.arcanumarchitecture.com/original-joes-san-francisco). The restaurant interior, surrounding shops, park and house fronts are artistic interpretations. The entrance and walking distances are estimates. Run `python3 tools/district_data.py` to refresh the street records.

## Refresh

Run `python3 tools/union_data.py` from the project root with internet access. The standard-library script requests the public records and rewrites `public/data/union.json`. Existing builds can use the snapshot offline. Future data may change the result.
