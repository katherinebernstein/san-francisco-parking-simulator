# San Francisco Parking Simulator

[Play San Francisco Parking Simulator](https://katherinebernstein.github.io/san-francisco-parking-simulator/) · [Five playable chapters](Chapters.md) · [Hear the scene mix](public/audio/preview.mp3) · [Parking audit](Parking-audit.md)

Your friends got a table. Find a legal parking spot for 90 minutes before dinner gets cold. Play in a desktop browser with WebGL 2. Choose **Drive** to try it yourself or **Watch a park** to see a parallel park followed by the dinner receipt.

The game opens with the orange Hill lettering and the station wagon climbing the grade. Add `?title=plate` to preview the license plate or `?title=classic` for the original serif title.

Press **Esc** during a drive to see a fictional neighborhood post about your car. Click the comment count to read the top replies. The photo comes from the game scene and stays in your browser. The dinner clock stops while the neighbors keep talking. The title screen’s **Controls** button shows the Muni version. Add `?pause=muni` to the game URL to use it during a drive too.

## Your first drive

**Hold Gas or W to go. Release to stop.** Driving assist steers along the marked route and through intersections. Use **Q** or **E** to signal a different turn, **C** to take the straight route when offered, or click an exit. Steer yourself when you pull in or reverse. **↑** looks ahead through the windshield. **H** toggles assist. The first drive with assist on shows a short reminder until you move or dismiss it.

**Drive** reveals one of [five neighborhoods](Chapters.md). The GPS announces arrival outside your restaurant. Find a space facing traffic flow that stays legal for the next 90 minutes.

**Next chapter** takes you to the next unexplored neighborhood in numbered order. A visit counts when your result appears, even after a ticket, tow or crash. Until you reach the fifth neighborhood, **Retry** or **T** lets you try a failed attempt again with different parking. Watching the demo or leaving before the result keeps your count unchanged.

Your fifth distinct report opens the neighborhood postcards automatically after five seconds. **Pick a neighborhood** opens them right away. Choose any card to start a fresh drive or go back to read the report. The map button by the left mirror now opens the postcards during a drive. **Resume** or **Esc** returns to the same spot. Progress stays in this browser when local storage is available. The tour lasts for the current session if storage is blocked. To request an unexplored starting chapter for review, add `?chapter=1` through `?chapter=5` to the URL.

Check temporary notices, driveways and red curbs. Click any board on a pole or its Curb view marker to inspect the entire stack. Click again to return. The **Sign** button lights up near a readable sign. It and **F** check the space under your bumpers first, then the nearest sign ahead. The 141 stacks have three different three-board layouts and one four-board layout. In each scenario the posted tow window conflicts with your 90-minute visit. For example, when you arrive at Original Joe’s on Saturday at 6:52 PM, the green two-hour plate allows only eight minutes before the 7 PM tow window.

Each live drive varies the open spaces and the spacing between parked cars. Blocks closest to the restaurant usually start full. Other drivers signal, pull out and claim spaces. Check your mirrors before reversing. **Watch a park** shows a legal space beside an ordinary two-hour sign on Stockton. Each successful park you make has a one-in-three chance of a neighbor tapping on the window and asking “Are you leaving?” The demo skips this encounter.

## Driving assist

Driving assist starts on. Click the **Driving assist** switch or press **H** on the title screen, during a drive or in the pause menu. The browser remembers your choice when local storage is available. During a drive the switch is at the upper right. Its second line tells you when the game helps steer and when you take over.

- **Circle the block.** In Drive, click 5, 10 or 15 mph, or press **1**, **2** or **3**. Cruise keeps moving through the highlighted turns and slows for cars ahead. It can start moving again as traffic clears. Brake or tap **S** to cancel. Pausing, changing gear or reading a sign also cancels cruise.
- **Drive yourself.** Hold Gas or **W** to accelerate up to 20 mph on a straight road. Release to stop and hold on the hill. If cruise is on, releasing Gas resumes cruise at your selected speed. After a small correction at road speed, the car eases back toward the middle of the lane.
- **Pull over.** Steer deliberately toward the curb. Signaling first makes the handoff quicker. Cruise and guided turns drop out, and the switch reads **You steer to park**. Driving assist stays on and still brakes when you release Gas. Tap Gas to inch forward. Holding it still accelerates in Drive, so release early for small adjustments. When rolling, releasing the steering control straightens the wheels along your new heading.
- **Park.** Tap Gas or **W** for a small nudge. The wheel holds its angle at a crawl and in reverse. Click the wheel or press **C** to straighten. A curb hit plays a short scrape once per contact.
- **Rejoin traffic.** Steer back into the lane and release the wheel. Lane centering resumes as you merge or line up. You can also select a cruise speed from the lane.

**GPS** starts with north at the top. In Drive, click the compass on the dashboard display or press **N** to switch to **Heading up**. The streets rotate around the blue arrow and the red end of the compass always points north. The map keeps the restaurant pin in view. Your browser remembers the setting when local storage is available. Click elsewhere on the display or hold **↓** for a closer look.

**Curb view** works with driving assist on or off. Click its label or press **M** to collapse or reopen it. The walking distance to the restaurant stays visible even when the view is collapsed.

In reverse the mirrors dip and the view turns toward the backup display. The white line marks the bumper. Yellow lines project the turn. In the small overhead view the car points up and dashed lines extend the front and rear bumpers. Amber marks the actual driveway cuts and ramps. Red marks restricted curb paint. Check dates yourself. Get out for individual front and rear curb distances.

## Driving with the mouse

1. For manual speed control, cancel cruise with **Brake**. Hold **Gas** to move. Drag sideways while holding it to steer. Release to brake and hold the car on the hill. A quick click makes a small adjustment. With assist off, hold the brake to stay stopped on hills when using the keyboard.
2. Drag the steering wheel or use the buttons on either side of it to set your angle before moving. Click the wheel to straighten. Click a signal to switch it on or off. After a turn in that direction, straightening the wheel cancels the signal automatically.
3. Click any of the three live mirrors to enlarge it. Click again to shrink it. Click a parking sign or its marker in Curb view. Click the dashboard screen to zoom the map or backup camera.
4. At a stop choose **Drive** or **Reverse**. Clicking the instrument cluster also switches gears. The sensor lights show nearby vehicles and their distance in feet and inches. Beeps speed up as the gap closes on a collision course. The sensors warn about other cars only.
5. Click **Get out** at a stop to inspect the car. Drag the view or click **Front**, **Curb** or **Rear**. Click **Get back in** to adjust. Click **Park** when you're ready for the verdict. Inspection time counts toward dinner.

## Keyboard shortcuts

| Action | Keys |
| --- | --- |
| Toggle driving assist | H |
| Cruise at 5, 10 or 15 mph in Drive | 1, 2, 3 |
| Show or hide curb view | M |
| Accelerate in the selected gear, brake | W, S |
| Look straight ahead through the windshield | ↑ |
| Steer left, straighten, steer right | A, C, D |
| Signal left or right, tap again to cancel | Q, E |
| Switch between Drive and Reverse | Stop and tap R. With assist off, also hold S |
| Turn your head | Drag the mouse |
| Check the left, center or right mirror | Hold ←, V or → |
| Look at the navigation display or backup camera | Hold ↓ |
| Switch GPS between North up and Heading up in Drive | N |
| Read a nearby parking sign | Slow to a crawl or stop and hold F |
| Get out or get back in at a stop | X |
| Check front, curb or rear from outside | 1, 2, 3 |
| Commit to parking | At a stop, hold Space for half a second. With assist off, also hold S |
| Pause and review controls, restart | Esc, T |

Try short steering inputs. With assist off and keyboard controls, gravity takes over when the brake releases. Reverse uphill with some power. Once parallel, brake within 18 inches of the curb, turn your front wheels toward the curb downhill or away uphill and commit. Look left if someone taps on your window. The exterior shot follows the question automatically.

The score includes estimated walking time, alignment, clearance, elapsed time, honks and bumps. Dinner uses the time spent parking plus an estimated walk to the door. Arrive before 6:55 PM for appetizers, before 6:58 PM for entrées, or before 7:02 PM for the last bite of pasta. Later arrivals get a saved plate. You learn about a ticket or tow after dinner. Crash and you miss dinner entirely.

## Sound

Each MP3 is in [public/audio](public/audio/). The [cue sheet](public/audio/SOUND.md) covers timing, levels and ideas for more blocks. The game plays these layers separately, with engine speed, tires, signal, shifting, clearance and parking events driven by the simulation. Nearby moving cars trigger pass-by sounds during a drive.

## What comes from the street

The [street inventory](public/data/street-specs.csv) covers 455 playable blocks in five chapters. [Data sources and map limits](public/data/neighborhood-sources.md) explain the directions, estimated grades and in-game closures. The first 147 m of Union Street from Taylor to Mason retain the [original survey data](public/data/union-sources.md). The map uses simplified street widths and geometry. Signs, parking rules, traffic and available spaces serve each scenario.

Each restaurant has its own modeled facade, entrance, lettering and windows. Surrounding homes and shops mix 3D bays, stairs, storefronts and garages with generated textures. ImageGen supplied the artwork, neighborhood textures, skyline panoramas and restaurant interior backgrounds. The skyline and the neighbor use flat images. The vehicles are procedural.

Surface textures come from Poly Haven under [CC0](https://polyhaven.com/license). The game uses [asphalt](https://polyhaven.com/a/asphalt_02), [worn asphalt](https://polyhaven.com/a/worn_asphalt), [leather](https://polyhaven.com/a/fabric_leather_01), [bark](https://polyhaven.com/a/bark_platanus), [plaster](https://polyhaven.com/a/white_plaster_02), [brushed concrete](https://polyhaven.com/a/brushed_concrete) and [concrete paving](https://polyhaven.com/a/concrete_pavement_02).

## Development

Use Node.js 24 and run `npm ci` for a fresh checkout. Source is in [src](src/). The game uses [Three.js](https://threejs.org/). Keyboard and mouse are the tested input path. Standard controller support is experimental.

- `npm run dev` starts a local preview.
- `npm test` runs the simulation tests.
- `npm run portable` builds the site in `dist/` and creates a self-contained game and parking reports in `release/`. Open **San Francisco Parking Simulator.html** to play offline.
- `npm run pages` tests the game and rebuilds `docs/`. GitHub Pages serves that directory from `main`. Commit the rebuilt files with your changes to update the live site.

## Street research and title audio

Reference photos and local research files stay outside the game. The game never connects to Mapillary. The streetscape uses numeric lot widths and roof heights derived from city building data, with custom models for the restaurants, selected shops and landmarks.

[One More Block](public/audio/radio.mp3) is a 64-second original instrumental title loop. The radio control remembers the player's choice. Browsers that block autoplay show Play radio. Starting a drive or demonstration fades the radio out.
