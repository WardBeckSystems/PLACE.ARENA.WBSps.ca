/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The ARENA (MIX ▸ ARENA): a place to mix in the round. The listener stands on the centre spot and faces FRONT. The
 * rail is around the floor, and the seats rise around the rail.
 *
 *   where a position stands   The angle around the centre is the direction it is heard from, around all the
 *                             speakers (the fronts ahead, the surrounds behind). The distance from the centre is how
 *                             much it is only there: on the centre spot it is in each speaker, at the rail only in its
 *                             own direction.
 *   how tall it stands        How loud (flat = OFF … +10 decibels).
 *
 * The TAP mixes (SUB MODULE - ENGINE.PLACE.WBSps.ca/rust/venues, /api/arena) to wbs-arena-mix. The rack, the faces and the hand are
 * the venue kit (src/modules/venue). This file is the place: its shape and its floor.
 *
 * Why: the user asked for it (user, 2026-12-06: "like stage I would like arena").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (ArenaView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import { textPicture } from '../../../../src/modules/venue/glow-pics';
import type { Format } from '../../../../src/modules/venue/client';

/** The radius of the floor, and the position of its centre, metres. */
const RADIUS = 6, CENTRE_DEPTH = 7;
/** Gives position `slot` of `count` on a ring of radius `radius`, turned by `turn`. Why: the home positions. */
const ring = (slot: number, count: number, radius: number, turn: number): [number, number] => {
  const angle = (slot / count + turn) * Math.PI * 2;
  return [radius * Math.sin(angle), radius * Math.cos(angle)];
};
/** Gives a circle at height `height`, `radii` floor radii out. */
const circle = (radii: number, height: number, pointCount = 72): V3[] => Array.from({ length: pointCount }, (_, pointIndex) => {
  const angle = (pointIndex / pointCount) * Math.PI * 2;
  return [Math.sin(angle) * RADIUS * radii, height, CENTRE_DEPTH + Math.cos(angle) * RADIUS * radii];
});
/** The speakers of each format: name, angle (degrees, 0 = FRONT), and the channel that lights it. */
const AZIMUTHS: Record<Format, [string, number, number][]> = {
  '2.0': [['L', -90, 0], ['R', 90, 1]],
  '4.0': [['L', -45, 0], ['R', 45, 1], ['Ls', -135, 2], ['Rs', 135, 3]],
  '5.1': [['L', -30, 0], ['R', 30, 1], ['C', 0, 2], ['Ls', -110, 4], ['Rs', 110, 5]],
};

/** The ARENA place: its shape, home positions, pan law, speakers and floor. Why: the venue kit draws and pans from it. */
export const ARENA: Place = {
  key: 'arena', name: 'ARENA', cameraHeight: 11, cameraDepth: 12, hmax: 2.6, radius: 0.36, format0: '5.1',
  fit: [[-RADIUS * 1.5, 0, CENTRE_DEPTH], [RADIUS * 1.5, 0, CENTRE_DEPTH], [0, 4.5, CENTRE_DEPTH + RADIUS * 1.5], [0, -0.3, CENTRE_DEPTH - RADIUS * 1.5]],
  home: (positionIndex) => (positionIndex < 6 ? ring(positionIndex, 6, 0.4, 0) : ring(positionIndex - 6, 10, 0.8, 0.05)),
  clamp: (panAcross, panDepth) => { const distance = Math.hypot(panAcross, panDepth); return distance > 1 ? [panAcross / distance, panDepth / distance] : [panAcross, panDepth]; },
  toWorld: (panAcross, panDepth) => [panAcross * RADIUS, CENTRE_DEPTH + panDepth * RADIUS],
  fromWorld: (worldAcross, worldDepth) => [worldAcross / RADIUS, (worldDepth - CENTRE_DEPTH) / RADIUS],
  speakers: (format) => AZIMUTHS[format].map(([speakerName, azimuth, channel]) => { const angle = (azimuth * Math.PI) / 180; return [speakerName, Math.sin(angle) * RADIUS * 1.3, 3.2, CENTRE_DEPTH + Math.cos(angle) * RADIUS * 1.3, channel]; }),
  drawFloor: ({ context: context, polygon: polygon, project: project, colours: colours, font, pixelRatio: devicePixelRatio, ppm: pixelsPerMetre }: Draw) => {
    // The seats that rise around the rail, from the top row down.
    for (let row = 4; row >= 1; row--) polygon(circle(1.06 + 0.11 * row, 0.55 * row), row % 2 ? colours.seat : colours.edge);
    polygon(circle(1.06, 0.35), colours.edge);
    // The floor, its rings and the centre lines.
    polygon(circle(1, 0), colours.floor, colours.board);
    context.strokeStyle = colours.board; context.lineWidth = devicePixelRatio;
    for (const radii of [0.25, 0.5, 0.75]) { context.beginPath(); circle(radii, 0).forEach((point, pointIndex) => { const [screenAcross, screenDown] = project(point); if (pointIndex) context.lineTo(screenAcross, screenDown); else context.moveTo(screenAcross, screenDown); }); context.closePath(); context.stroke(); }
    context.setLineDash([4 * devicePixelRatio, 6 * devicePixelRatio]);
    context.beginPath();
    for (const [lineStart, lineEnd] of [[[0, 0, CENTRE_DEPTH - RADIUS], [0, 0, CENTRE_DEPTH + RADIUS]], [[-RADIUS, 0, CENTRE_DEPTH], [RADIUS, 0, CENTRE_DEPTH]]] as [V3, V3][]) { const startPoint = project(lineStart), endPoint = project(lineEnd); context.moveTo(startPoint[0], startPoint[1]); context.lineTo(endPoint[0], endPoint[1]); }
    context.stroke(); context.setLineDash([]);
    // The listener on the centre spot, facing FRONT.
    const [headAcross, headDown] = project([0, 0, CENTRE_DEPTH]), metre = pixelsPerMetre(CENTRE_DEPTH), headRadius = 0.35 * metre;
    context.fillStyle = colours.ink; context.beginPath(); context.ellipse(headAcross, headDown, headRadius, headRadius * 0.5, 0, 0, Math.PI * 2); context.fill();
    const [noseAcross, noseDown] = project([0, 0, CENTRE_DEPTH + 0.6]);
    context.beginPath(); context.moveTo(noseAcross, noseDown); context.lineTo(headAcross - headRadius * 0.5, headDown - headRadius * 0.1); context.lineTo(headAcross + headRadius * 0.5, headDown - headRadius * 0.1); context.closePath(); context.fill();
    const [frontAcross, frontDown] = project([0, 0.4, CENTRE_DEPTH + RADIUS * 1.06]);
    // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
    textPicture(context, 'FRONT', frontAcross, frontDown, font(0.5 * pixelsPerMetre(CENTRE_DEPTH + RADIUS)), colours.ink, 'bottom');
  },
};

/** The ARENA view: the venue kit with this place. Why: src/app.ts builds it. */
export class ArenaView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, ARENA, 'M456 ARENA: in the round. The angle round the centre is where it is heard from, how far from the centre how much only there, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
