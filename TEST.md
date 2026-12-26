# Test: ARENA

The ARENA: a place to mix in the round; the angle round the centre is where a position is heard from.

## Automated test

From a clone of this repository alone: `node test/run.mjs` (it fetches the shell that
[module-interface.json](module-interface.json) names and writes `test/results/`; the guide is "Test a module" in the XTM's
[docs/SDK.md](https://github.com/WardBeckSystems/XTM.WBSps.ca/blob/main/docs/SDK.md#test-a-module)).

Run this command in the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a
submodule):

```sh
node tools/module-test.mjs PLACE.ARENA.WBSps.ca
```

The command uses [test/module-test.json](test/module-test.json). It checks these items:

| Check | What it checks |
|---|---|
| Links | Each link in the Markdown and HTML of this repo goes to a file that git tracks, and each `#anchor` goes to a heading. |
| The XTM, headless, on PLACEMENT → ARENA | Min. 3 modules. M456, M456B and M477 show. No part is outside its module. No script error. |
| `GET /api/arena` (only when the Tap answers on :8467) | Status 200, JSON with the keys `venue`, `pick`, `positions` and `master` |

Exit 0: each check passed or was skipped. On a failure, the reason is below the summary table. The screenshot is in
the scratch folder.

## Test by hand

Start the Audio Tap (`http://localhost:8467`) and open the XTM.

1. Open PLACEMENT → ARENA. The bucket shows the place (M456, eight wide), the POSITION picked (M456B) and the MASTER (M477).
2. Click a column: the M456B shows its name and source; BACK / NEXT step through the sixteen positions.
3. Drag the column across the floor: its pan follows (watch the M477 VU and the meters as it moves).
4. Drag its top (or turn the wheel over it): flat is OFF, taller is louder, up to +10 dB.
5. M477 FORMAT 2.0 / 4.0 / 5.1: the mix changes width; the VU and MASTER LEVEL follow.

Last test by hand: not recorded.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks each Markdown link on each push, each pull request
and each week (two at a time; a 429 counts as a pass). To check outside links too, add `--external` to the command
above.
