# San Francisco Parking Simulator · Union Street parking audit

Three reviewers independently checked San Francisco parking rules, street geometry and reachable game outcomes. This audit describes the Union Street test cases, the guest driver and the simulated 90-minute dinner. Run `npm run portable` to preview the [four report designs](tools/reports.mjs) in `release/Parking reports.html`.

## How a result is chosen

A hard collision ends the drive immediately. Otherwise, choosing Park checks the car at that instant, including its orientation, steering, bumpers and intended stay. Each applicable reason appears once. A tow reason takes precedence over a ticket and keeps the other violations on the slip. A clean park gets a score. Only a clean park at G. Patterson’s expired notice earns the badge.

| Situation | In the game | Rule or design choice |
| --- | --- | --- |
| Moving sign | Tow for any overlap between the parked car, the posted space and the 90-minute stay. The end instant is excluded. Other violations still count. | [SFMTA temporary signage](https://www.sfmta.com/permits/temporary-signage). The game assumes authorized notices posted in time. |
| Residential sign | No permit citation for dinner. | The [Union snapshot](public/data/union-sources.md) gives visitors two hours from 8 AM to 9 PM Monday–Saturday. The stay is only 90 minutes. |
| Driveway | Any bumper over the cut counts. A partial block earns a ticket. For a full-width block, the game assumes a resident calls for a tow. | [SFMTA driveway guidance](https://www.sfmta.com/getting-around/drive-park/towed-vehicles/contest-tow). A partial obstruction can also be towed in real life. The player lives elsewhere. |
| Red paint and Muni | Ticket. The report names both red-zone types if the car spans their boundary. | [California DMV parking guidance](https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/navigating-the-roads-cont1/). A red zone can also result in a real tow. |
| Loading, accessible and reserved spaces | Ticket with the specific curb category. | The game assumes these restrictions apply during dinner, with no placard or special authorization. The remaining commercial and passenger loading plates are single signs. |
| Three stacked signs | Tow if the 90-minute stay overlaps 7–10 PM Monday through Saturday. Tuesday 7–9 AM street cleaning would give a ticket. | The 11 simulated zones have gray curbs. The two-hour daytime limit allows a 90-minute visit, but the Area A exception applies only to that limit. The posted days and hours also drive the inspection. At the Saturday start, 6:52–8:22 PM overlaps the tow window. These locations and times are fictional. |
| Crosswalk, intersection or ramp | Each actual overlap counts. A corner ramp and a driveway get different descriptions. | The marked crosswalks and intersection share their edges with the scene. The two approaches in this level have marked restrictions. [SFMTA daylighting](https://www.sfmta.com/getting-around/walk/pedestrian-improvements-toolkit/daylighting) allows marked distances to vary. |
| Double parking or leaving the car in traffic | Tow. A car alongside a parked vehicle gets the more specific double-parking reason. | [Vehicle Code §22500](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=VEH&sectionNum=22500.) and [§22651](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=VEH&sectionNum=22651.). The game treats a center beyond the 8-foot parking lane as an obstruction. |
| Wrong direction, angle or distance | Ticket. Both curbside wheels must be within 18 inches. Exactly 18 passes. The outside display and the report use the same axle measurements. | [SFMTA parking guidance](https://www.sfmta.com/getting-around/drive-park/how-avoid-parking-tickets). The six-degree parallel tolerance is a gameplay allowance. The game rounds over-limit gaps up to whole inches. |
| Hill parking | With the curb on your right, turn left uphill and right downhill. Straight wheels fail on the hill. An arrow tap in the correct direction counts. | [San Francisco’s application of §7.2.35](https://media.api.sf.gov/documents/Jul23_Openness.pdf#page=76) uses a grade exceeding 3%. The game uses the displayed whole-degree direction, sets the parking brake on commit and does not simulate a subsequent rollback. |
| Car contact | Above 1.05 m/s at contact, the drive ends with no dinner. A slower touch costs points once until you back away. A curb or end barrier stops the car. | Game difficulty choices. The swept rectangle is checked in time order, including turns with both endpoints clear. |
| Dinner | Crash means no dinner. Otherwise, time to arrive includes driving, inspection and an estimated walk. A ticket or tow is discovered after dinner. | The meal changes at 6:55, 6:58 and 7:02 PM. The current game estimates a walk to the restaurant door at 601 Union at 1.28 m/s. |

[Real towing decisions](https://www.sfmta.com/getting-around/drive-park/towed-vehicles) depend on authorization and circumstances. The report is a game outcome. It does not predict actual enforcement, issue fines or request payment. The citation design borrows familiar field ordering from [a photographed San Francisco ticket](https://sfstandard.com/2023/11/20/san-francisco-owed-200-million-for-unpaid-parking-tickets/).

## What the reviewers reproduced

- An uphill car with a right-side curb could be ticketed for correctly steering left. The revised check uses the driver's perspective and ignores level ground. Steering no longer needs a hidden 13.75° minimum.
- A car showing 6 inches at its nearest bumper could have a rear wheel nearly 20 inches away. The inspection now shows the front and rear separately. A bumper touching a zone boundary without crossing it is clear.
- The September 12 notice used to tow indefinitely. At 9 PM it now expires. Tomorrow's notice affects a stay only when it reaches past 5 PM tomorrow. The dashboard and posted notices use the same clock.
- No legal uphill slot was available. One staged car was removed at 98.23 m. The first moving bay was also shorter than the player’s car. Its neighboring cuts were adjusted to match the posted 20 feet. The three moving notices cover 10 feet each way. The [original survey](public/data/union.json) is unchanged.
- The game treats two short corner cuts in the combined driveway and ramp inventory as pedestrian ramps. Yellow tactile strips identify them. Garage artwork is approximate. The scored boundaries are the sidewalk cuts, also drawn on the parking monitor.
- A car could hit a parked vehicle before a curb in one step and escape the crash. A second case grazed a bumper between clear endpoints. Both are in the regression tests, together with braking and accelerating across the crash threshold.

## Reproduction

Run `npm test` for [drive physics](tests/drive.test.js), [sensors and dinner](tests/parking.test.js), [enforcement](tests/enforcement.test.js) and [assisted controls and end cards](tests/assist.test.js). The tests include drives from the start at 60 and 120 simulation steps per second, a scan every centimeter from 2 m to 137 m along both curbs, and checks against the exterior car mesh. The reviewers also ran independent randomized polygon and outcome checks. Those probes sampled possible configurations and cannot prove every continuous position.

At the starting time with the car parallel, correctly steered and 15 cm from the curb, these are the available chassis-center ranges measured downhill from Taylor. They are spoilers.

| Direction | Center position | Expected outcome |
| --- | --- | --- |
| Downhill | 25.14 m | Tow for the active notice only |
| Downhill | 61.85–68.18 m | Parked with G. Patterson’s badge |
| Downhill | 91.51–94.24 m | Parked under tomorrow’s notice |
| Uphill | 96.72–100.30 m | Parked with steering left |
| Downhill | 127.60 m | Ticket for both transit and ordinary red zones |

The body is a 4.32 m by 1.80 m rectangle in the street plane. The curved mesh, mirrors, curb textures and slope can differ slightly at the edges. [SFMTA Digital Curb](https://www.sfmta.com/digital-curb) is an inventory. The game’s centimeter tests apply only to this modeled block.
