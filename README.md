# PLACE.ARENA.WBSps.ca

The **ARENA** of the Ward-Beck XTM (the footer's MIX drop-up): like the STAGE, a place to mix in, here in the round.
The listener stands on the centre spot facing FRONT; round the floor the rail, round the rail the seats rising.

| | |
|---|---|
| Where a position stands | The angle round the centre is where it is heard from, all round the speakers (ahead the fronts, behind the surrounds). How far from the centre is how much it is only there: on the centre spot it is in every speaker, at the rail only in its own direction. |
| How tall it stands | How loud: flat = OFF … +10 dB. |

Drag a column to move it, drag its top (or turn the wheel over it) for its level, click to pick it. The bucket is ten
modules: the ARENA eight wide (M456), the POSITION picked (M456B: name, source, BACK / NEXT, LEVEL, ON) and the
MASTER (M477: FORMAT 2.0 / 4.0 / 5.1, VU, MASTER LEVEL).

`web/index.ts` is the place: its geometry and how its floor is drawn. The bucket, the faces and the hand are the XTM's
venue kit (`src/modules/venue`), shared with [Stadium](https://github.com/WardBeckSystems/PLACE.STADIUM.WBSps.ca) and
[Studio](https://github.com/WardBeckSystems/PLACE.STUDIO.WBSps.ca). The Audio Tap mixes ([PLACE.STAGE.WBSps.ca](https://github.com/WardBeckSystems/PLACE.STAGE.WBSps.ca) `rust/venues`, `/api/arena`) to
`wbs-arena-mix`, with its own AES67 transmitter.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The place (`ARENA`: its shape, home positions, speakers and floor) and its view (`ArenaView`) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` of the XTM checks |

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
