// Draws the run map, bottom (first floor) to top (boss). Reads state only; never changes it.

import { Container, Graphics, Text } from 'pixi.js';
import { type Room, type RoomType, type Run, currentRoom, nextRooms } from '../logic/run.ts';
import { hoverable } from './hover.ts';

// ponytail: placeholder look (letters in circles) until room icons exist.
const ROOM_LOOK: Record<RoomType, { color: number; letter: string }> = {
  fight: { color: 0xb8b8c8, letter: 'F' },
  elite: { color: 0xe05a47, letter: 'E' },
  heal: { color: 0x5ad17a, letter: 'H' },
  shop: { color: 0xf2c94c, letter: 'S' },
  boss: { color: 0xb070e0, letter: 'B' },
};
/** The route taken, in the hero's color. */
const ROUTE_COLOR = 0x4f8cff;
const EDGE_COLOR = 0x4a4a58;
const BACKGROUND = 0x15151c;
/** Pixels kept clear above and below the map. */
const MARGIN_TOP = 30;
const MARGIN_BOTTOM = 40;
/** Largest spacing between columns and floors, in pixels. */
const MAX_GAP_X = 110;
const MAX_GAP_Y = 80;

/**
 * Redraws the map into `root`, fitted to a width x height screen. Rooms the hero can enter
 * are outlined white and numbered (1, 2, ... left to right); tapping one calls `onPick`. Elite rooms show which elite
 * they hold (D-124); hovering one (touch: holding it) calls `onInspect`.
 */
export function drawMap(root: Container, run: Run, width: number, height: number, onPick: (id: number) => void, onInspect: (room: Room | null) => void): void {
  root.removeChildren().forEach((c) => c.destroy({ children: true }));
  const floors = Math.max(...run.rooms.map((r) => r.floor));
  const cols = Math.max(...run.rooms.map((r) => r.col)) + 1;
  const gapX = Math.min(MAX_GAP_X, width / (cols + 1));
  const gapY = Math.min(MAX_GAP_Y, (height - MARGIN_TOP - MARGIN_BOTTOM) / floors);
  const radius = Math.min(gapX, gapY) * 0.3;
  const top = (height - MARGIN_TOP - MARGIN_BOTTOM - floors * gapY) / 2 + MARGIN_TOP;
  const at = (r: Room) => ({ x: width / 2 + (r.col - (cols - 1) / 2) * gapX, y: top + (floors - r.floor) * gapY });

  const here = currentRoom(run);
  const choices = nextRooms(run);
  const visited = new Set(run.path);
  const taken = new Set(run.path.slice(1).map((id, i) => `${run.path[i]}-${id}`));

  const edges = new Graphics();
  for (const room of run.rooms) {
    for (const id of room.next) {
      const a = at(room);
      const b = at(run.rooms[id]!);
      const onRoute = taken.has(`${room.id}-${id}`);
      const ahead = room === here && run.state === 'map';
      edges
        .moveTo(a.x, a.y)
        .lineTo(b.x, b.y)
        .stroke({ width: onRoute ? 4 : 2, color: onRoute ? ROUTE_COLOR : ahead ? 0xffffff : EDGE_COLOR, alpha: ahead ? 0.7 : 1 });
    }
  }
  root.addChild(edges);

  const passedFloor = here?.floor ?? -1;
  choices.forEach((room, i) => drawRoom(room, i + 1));
  for (const room of run.rooms) if (!choices.includes(room)) drawRoom(room);

  function drawRoom(room: Room, number?: number): void {
    const { x, y } = at(room);
    const look = ROOM_LOOK[room.type];
    const r = room.type === 'boss' ? radius * 1.4 : radius;
    const g = new Graphics().circle(x, y, r).fill(visited.has(room.id) ? look.color : BACKGROUND);
    if (number !== undefined) g.stroke({ width: 3, color: 0xffffff });
    else if (room === here) g.stroke({ width: 4, color: ROUTE_COLOR });
    else g.stroke({ width: 2, color: look.color });
    // Rooms left behind (or skipped) fade out.
    g.alpha = !visited.has(room.id) && room.floor <= passedFloor ? 0.3 : 1;
    const letter = new Text({
      text: look.letter,
      style: { fill: visited.has(room.id) ? BACKGROUND : look.color, fontSize: r, fontFamily: 'monospace', fontWeight: 'bold' },
    });
    letter.anchor.set(0.5);
    letter.position.set(x, y);
    g.addChild(letter);
    if (number !== undefined) {
      const label = new Text({ text: String(number), style: { fill: 0xffffff, fontSize: 14, fontFamily: 'monospace' } });
      label.anchor.set(0, 0.5);
      label.position.set(x + r + 4, y);
      g.addChild(label);
      g.cursor = 'pointer';
    }
    const elite = room.type === 'elite' && room.encounter;
    if (elite) {
      const name = new Text({ text: elite, style: { fill: look.color, fontSize: 11, fontFamily: 'sans-serif', align: 'center', wordWrap: true, wordWrapWidth: gapX * 0.9 } });
      name.anchor.set(0.5, 0);
      name.position.set(x, y + r + 2);
      // A backing, so route lines don't cross the name.
      g.addChild(new Graphics().roundRect(x - name.width / 2 - 3, y + r + 1, name.width + 6, name.height + 2, 3).fill(BACKGROUND), name);
    }
    if (number !== undefined || elite) {
      g.eventMode = 'static';
      const pick = number !== undefined ? () => onPick(room.id) : undefined;
      if (elite) hoverable(g, { over: () => onInspect(room), out: () => onInspect(null), tap: pick });
      else g.on('pointertap', pick!);
    }
    root.addChild(g);
  }
}
