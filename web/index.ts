/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The ARENA (MIX ▸ ARENA): a place to mix in the round. The listener stands on the centre spot and faces FRONT. The
 * rail is around the floor, and the seats rise around the rail.
 *
 *   where a position stands   The angle around the centre is the direction it is heard from, around all the
 *                             speakers (the fronts ahead, the surrounds behind). The distance from the centre is how
 *                             much it is only there: on the centre spot it is in each speaker, at the rail only in its
 *                             own direction.
 *   how tall it stands        How loud (flat = OFF … +10 dB).
 *
 * The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/arena) to wbs-arena-mix. The rack, the faces and the hand are
 * the venue kit (src/modules/venue). This file is the place: its shape and its floor.
 *
 * Why: the user asked for it (user, 2026-12-06: "like stage I would like arena").
 *
 * Why a separate file: each place is its own module repo. Used by: src/app.ts (ArenaView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import { textPic } from '../../../../src/modules/venue/glow-pics';
import type { Format } from '../../../../src/modules/venue/client';

/** The radius of the floor, and the position of its centre, metres. */
const R = 6, ZC = 7;
/** Gives position `n` of `count` on a ring of radius `r`, turned by `turn`. Why: the home positions. */
const ring = (n: number, count: number, r: number, turn: number): [number, number] => {
  const a = (n / count + turn) * Math.PI * 2;
  return [r * Math.sin(a), r * Math.cos(a)];
};
/** Gives a circle at height `y`, `k` floor radii out. */
const circle = (k: number, y: number, n = 72): V3[] => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [Math.sin(a) * R * k, y, ZC + Math.cos(a) * R * k];
});
/** The speakers of each format: name, angle (degrees, 0 = FRONT), and the channel that lights it. */
const AZ: Record<Format, [string, number, number][]> = {
  '2.0': [['L', -90, 0], ['R', 90, 1]],
  '4.0': [['L', -45, 0], ['R', 45, 1], ['Ls', -135, 2], ['Rs', 135, 3]],
  '5.1': [['L', -30, 0], ['R', 30, 1], ['C', 0, 2], ['Ls', -110, 4], ['Rs', 110, 5]],
};

/** The ARENA place: its shape, home positions, pan law, speakers and floor. Why: the venue kit draws and pans from it. */
export const ARENA: Place = {
  key: 'arena', name: 'ARENA', camY: 11, z0: 12, hmax: 2.6, r: 0.36, format0: '5.1',
  fit: [[-R * 1.5, 0, ZC], [R * 1.5, 0, ZC], [0, 4.5, ZC + R * 1.5], [0, -0.3, ZC - R * 1.5]],
  home: (k) => (k < 6 ? ring(k, 6, 0.4, 0) : ring(k - 6, 10, 0.8, 0.05)),
  clamp: (x, y) => { const r = Math.hypot(x, y); return r > 1 ? [x / r, y / r] : [x, y]; },
  toWorld: (x, y) => [x * R, ZC + y * R],
  fromWorld: (X, Z) => [X / R, (Z - ZC) / R],
  speakers: (f) => AZ[f].map(([n, az, ch]) => { const a = (az * Math.PI) / 180; return [n, Math.sin(a) * R * 1.3, 3.2, ZC + Math.cos(a) * R * 1.3, ch]; }),
  drawFloor: ({ g, poly, P, c, font, dpr, ppm }: Draw) => {
    // The seats that rise around the rail, from the top row down.
    for (let i = 4; i >= 1; i--) poly(circle(1.06 + 0.11 * i, 0.55 * i), i % 2 ? c.seat : c.edge);
    poly(circle(1.06, 0.35), c.edge);
    // The floor, its rings and the centre lines.
    poly(circle(1, 0), c.floor, c.board);
    g.strokeStyle = c.board; g.lineWidth = dpr;
    for (const k of [0.25, 0.5, 0.75]) { g.beginPath(); circle(k, 0).forEach((p, i) => { const [x, y] = P(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.stroke(); }
    g.setLineDash([4 * dpr, 6 * dpr]);
    g.beginPath();
    for (const [a, b] of [[[0, 0, ZC - R], [0, 0, ZC + R]], [[-R, 0, ZC], [R, 0, ZC]]] as [V3, V3][]) { const p = P(a), q = P(b); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }
    g.stroke(); g.setLineDash([]);
    // The listener on the centre spot, facing FRONT.
    const [hx, hy] = P([0, 0, ZC]), m = ppm(ZC), hr = 0.35 * m;
    g.fillStyle = c.ink; g.beginPath(); g.ellipse(hx, hy, hr, hr * 0.5, 0, 0, Math.PI * 2); g.fill();
    const [nx, ny] = P([0, 0, ZC + 0.6]);
    g.beginPath(); g.moveTo(nx, ny); g.lineTo(hx - hr * 0.5, hy - hr * 0.1); g.lineTo(hx + hr * 0.5, hy - hr * 0.1); g.closePath(); g.fill();
    const [fx, fy] = P([0, 0.4, ZC + R * 1.06]);
    // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
    textPic(g, 'FRONT', fx, fy, font(0.5 * ppm(ZC + R)), c.ink, 'bottom');
  },
};

/** The ARENA view: the venue kit with this place. Why: src/app.ts builds it. */
export class ArenaView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, ARENA, 'M456 ARENA: in the round. The angle round the centre is where it is heard from, how far from the centre how much only there, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
