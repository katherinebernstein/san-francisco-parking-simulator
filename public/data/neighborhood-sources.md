# San Francisco street inventory

[Street specifications](street-specs.csv) lists every playable block in the five chapters. The expanded maps cover 50.536 km of streets. The game uses 555 distinct city centerline records to construct 455 blocks and 802 directions of travel. A two-way block contributes one row to the inventory and two directions to the driving network.

| Chapter | Blocks | Length in km | Directions | Steepest modeled section, in the direction shown | Peak grade |
| --- | ---: | ---: | ---: | --- | ---: |
| 01 · North Beach / Russian Hill | 87 | 10.134 | 163 | Filbert, Hyde to Leavenworth | −34.64% |
| 02 · Mission / Noe Valley | 131 | 15.216 | 251 | 22nd, Vicksburg to Church | −34.53% |
| 03 · Alamo Square / Hayes Valley | 90 | 10.292 | 147 | Steiner, Fulton to Grove | +19.46% |
| 04 · Cow Hollow / Marina | 76 | 8.347 | 150 | Webster, Vallejo to Broadway | +27.62% |
| 05 · Chinatown / Nob Hill | 71 | 6.547 | 91 | Taylor, Pine to California | +27.20% |

## Reading the inventory

The from and to streets follow the playable direction on one-way streets. On two-way streets the table runs west to east or north to south. Grades are positive uphill and negative downhill in that direction. Reverse the sign for the trip back.

- **Distance** is horizontal, from intersection center to intersection center, in game meters. The numbered block index starts at zero within each chapter and matches the simulation.
- **Mean grade** is the elevation change divided by horizontal distance, expressed as a percentage. **Signed peak grade** is the steepest part of the modeled road, sampled every 5 cm with the driving model’s half-meter slope calculation. A 10% grade rises 1 m in 10 horizontal meters.
- **Endpoint heights** use San Francisco City Datum in meters. A LiDAR node is the city's elevation estimate from airborne measurements. Where separate roadways share a game corner, the CSV identifies the mean of the participating nodes. All in-game grades are estimates. The city has supplied no field survey of individual game ramps.
- **Centerline direction** combines the directions of the contributing street records. **Game direction** incorporates the playable boundary and closures. The 13 rows with a closure change identify the direction removed from a two-way street. Fully excluded roads are described below. Space-separated centerline IDs refer to the municipal records.

## Public records and modeling choices

The snapshot was compiled December 18, 2026, Pacific time. The City and County of San Francisco publishes the following DataSF layers under the [Open Data Commons Public Domain Dedication and License](https://opendatacommons.org/licenses/pddl/1-0/). The city has no role in the game’s parking decisions.

| Source | How the game uses it |
| --- | --- |
| [Streets – Active and Retired](https://data.sf.gov/Geographic-Locations-and-Boundaries/Streets-Active-and-Retired/3psu-pn9h) | Active surface street records provide intersection IDs, geometry and directions. The compiler checks each subsegment for continuity and combines divided carriageways. It aligns streets to perpendicular local axes with east along positive X and south along positive Z. |
| [Street Nodes](https://data.sf.gov/Geographic-Locations-and-Boundaries/Street-Nodes/vd6w-dq8r) | The city derived node elevations from its April 2023 LiDAR terrain model. The compiler converts feet to meters and assigns one elevation to each shared corner. Chapter 01 uses Taylor and Union as its local zero. The CSV restores the city datum. |
| [Elevation Contours](https://data.sfgov.org/d/rnbg-2qxw) and [underlying five-foot lines](https://data.sfgov.org/api/views/6d73-6c4f.json) | The 92 new profiles use contour crossings on steep blocks. The compiler smooths the heights over 10 m and distributes the elevation correction for level intersections across the block. [The original Union block](union-sources.md) retains its own contour profile. The other 362 blocks interpolate between endpoints. |
| [SFMTA Digital Curb](https://www.sfmta.com/digital-curb) and [primary curb categories](https://data.sfgov.org/api/views/atn5-adnf.json) | The compiler projects curb lines to their block, preserving sidewalk side and policy type. Fulton between Webster and Laguna uses nearby parallel lines where the records lack a centerline ID. Bike parking is grouped with special uses. Signs, exact schedules, traffic and available spaces are game scenarios. |
| [Enterprise Addressing System](https://data.sfgov.org/d/3mea-di5p) | Restaurant addresses supply a side and approximate position on the block. The base address file lacked 28 Waverly Place, so the game estimates its location between 20 and 30 Waverly. The scene adjusts doors slightly to fit storefronts and corners. |
| [Street Signs](https://data.sfgov.org/d/m48z-6ji4) | The inventory helped check selected dead ends and closures, including Greenwich near Hyde and near Powell. The game does not model every sign or time-specific turn rule. |

## Map limits and closures

The map includes through streets and selected connecting alleys. Private roads, stairs, isolated stubs and some narrow alleys fall outside the playable network. Where a legal trip would require leaving the map or making a U-turn, the game closes that direction. The compiler checks the resulting routes both from and back to the restaurant. Use posted signs for real driving and parking.

- **North Beach / Russian Hill.** The 66 new blocks join the original 21. The staged street fair keeps the Columbus diagonal and the Powell link between Union and Filbert closed. Green ends before the stairs west of Taylor. Greenwich has [steps below Hyde](https://hoodline.com/2016/05/get-your-serve-on-at-russian-hill-s-alice-marble-tennis-courts/) and a through-traffic closure near Powell. The map omits Mason's interrupted link north of Greenwich. Filbert from Hyde descends east. The crooked block of Lombard also descends east, with its switchbacks straightened and its slope estimated between its endpoints.
- **Mission / Noe Valley.** 22nd runs east downhill from Sanchez through Vicksburg to Church. The [22nd Street Slow Street project](https://www.sfmta.com/projects/22nd-street-slow-street) covers the section farther east from Chattanooga to Bryant. The map uses the current centerline directions for local access. It does not simulate every [Mission Street turn restriction](https://www.sfmta.com/project-updates/mission-street-changes-approved-sfmta-board).
- **Alamo Square / Hayes Valley.** Grove and Pierce stop at [Alamo Square](https://sfrecpark.org/DocumentCenter/View/1519/Public-Meeting-Notice-PDF). The [Octavia Open Street](https://www.sfmta.com/vi/node/20857) interrupts the route between Hayes and Linden. Buchanan's park path between Grove and Fulton is excluded. Fell runs west from Gough to Divisadero. The short segment between Gough and Franklin allows only eastbound travel in the game to keep a return route.
- **Cow Hollow / Marina.** The north–south climbs on Fillmore and Webster have separate measured endpoints and contour profiles. The two directions of Lombard share a street in the simulation. Pacific Avenue is the southern edge.
- **Chinatown / Nob Hill.** Waverly Place runs south from Clay to Sacramento. [Huntington Park](https://www.sfrecpark.org/facilities/facility/details/Huntington-Park-438) occupies the block between Taylor and Cushman. The [Stockton tunnel](https://sfplanning.s3.amazonaws.com/archives/documents/9222-DEIR-2011.0471E.pdf#page=88) has no connection to surface California or Pine. Its exit lies outside the map, so the bore and the short surface dead end are closed. The Pine boundary ends at Taylor and Stockton because the one-way corners at Jones and Grant lack a complete return route.

## Refresh and verification

Run `python3 tools/neighborhood_data.py` from the project root with internet access. The script uses Python 3.9 or newer and the standard library. It preserves the original `union.json` and `district.json` and writes `neighborhoods.json`. Run `node tools/street_specs.mjs` to regenerate the CSV offline from the assembled maps. The exporter checks that every lane can reach every other lane within its chapter and that elevations agree at all turns. Source revisions may change future results.
