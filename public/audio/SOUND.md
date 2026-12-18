# San Francisco Parking Simulator · Union Street

[Listen to the mix](preview.mp3)

A soft engine idle, tires, distant traffic and tree birds leave room for a matter-of-fact GPS announcement. The cable car bell belongs near Mason. Keep it sparse so the listener can tell where they are. When the engine stops, let the driver believe they’re done for a second or two.

## What you hear

The 22.4-second preview condenses the whole parking story into one take. In play, each cue responds to the driver or a nearby vehicle. The voices, car sounds and ambience are designed samples, with no recordings made on location.

| Time | Cue |
| --- | --- |
| 0.0 s | Roll downhill with the windows closed. A double clang carries from Mason. |
| 2.5 s | The GPS announces “You have arrived.” |
| 4.2 s | The signal starts, a dinner text lands and a car passes on the left. |
| 8.8 s | The car behind gives a single short honk. |
| 9.6 s | Shift into Reverse. The engine works harder and the parking sensor speeds up. |
| 15.1 s | Ease into Drive, settle into the space and shut off the engine. |
| 18.1 s | Two knocks on glass, a faint key jingle and a voice from the driver’s side. “Are you leaving?” |

## Layering guide

Audition the scene first. Then try the street and engine loops together and add individual sounds. Escape stops everything. Keep the browser tab open for the audio test. Headphones help locate the knocks.

All files are 44.1 kHz stereo MP3s. The preview measures about −20 LUFS integrated and −1.9 dB true peak. The levels below are suggested linear Web Audio gains, with 1.0 at unity. They can be adjusted in the game.

| File | Repeat | Starting gain | Trigger |
| --- | --- | --- | --- |
| [radio](radio.mp3) | 64 s | 0.36 | “One More Block” on Curbside FM. Fade the music out as the player starts a drive. |
| [city](city.mp3) | 51.2 s | 0.40 | Independent traffic, bird and wind bed. Bring up slightly when the engine stops. |
| [engine](engine.mp3) | 5.6 s | 0.30–0.50 | Idle at normal speed. Ramp pitch with throttle and load. |
| [tires](tires.mp3) | 10.4 s | 0–0.40 | Fade with absolute road speed, including reverse. |
| [signal](signal.mp3) | 0.78 s | 0.62 | One tick and one tock per full cycle. |
| [bell](bell.mp3) | Once | 0.55 | Two perceived strikes of one brass gong in the distance. |
| [passby](passby.mp3) | Once | 0.42 | Approaching tire wash peaks on the left about 1.3 seconds in. |
| [horn](horn.mp3) | Once | 0.71 | A single scoring event for one waiting driver. |
| [arrival](arrival.mp3) | Once | 0.96 | Clear dash voice. Lower other sounds slightly for the line. |
| [message](message.mp3) | Once | 0.85 | Two notes and a little vibration as the mounted phone lights up. |
| [shift](shift.mp3) | Once | 0.90 | Short gear lever movement on an accepted gear change. |
| [curb](curb.mp3) | Once | 0.42–0.83 | First contact with the curb. Light taps play more quietly. Pull away to reset. |
| [proximity](proximity.mp3) | Once per pulse | 0.58 | In either direction, warn of a projected collision or a rapidly narrowing gap. Speed up from 720 ms to 140 ms. Quiet at a stop or while safely passing. |
| [knock](knock.mp3) | Once | 0.85 | Two taps and a small key jingle at the driver’s window. |
| [leaving](leaving.mp3) | Once | 1.00 | Trigger after the player glances left or after a slight delay. |

Decode loops into audio buffers and loop the entire buffer. Fade in and out to avoid jumps. The voice and taps already sit to the left, so avoid applying a second hard pan. Keep a short visual caption for every important sound.

## Sound ideas for the next block

- **The false departure.** The car in a tempting space starts its engine. An electric mirror motor whirs. The engine goes quiet again.
- **The hill.** Let a loose coin in the door pocket slide forward the first time the player tips over a steep crest.
- **Fog.** Smother the more distant traffic with a low-pass filter and let a single bay horn carry up the hill.
- **Embarrassment.** After a light bumper tap, a fussy car alarm follows the driver around the next corner and fades behind the buildings.

## Production

The ElevenLabs voices are Matilda for navigation and Mark for the neighbor. Generated ambience, engine, pass-by, bell and horn takes were edited and layered locally. The turn signal, shifter, sensor, window knocks, phone notification and tire texture are original synthesized effects. Confirm the intended release is covered by the account’s generation terms before public distribution.
