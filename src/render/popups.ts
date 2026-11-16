// Floating combat text ("-3", "interrupted!", "KO"). Lives in its own layer, so it outlasts
// redraws and ticks: each popup rises, holds, then fades out over POPUP_MS.

import { type Container, type Ticker, Text } from 'pixi.js';
import type { TickEvent } from '../logic/battle.ts';
import type { Hex } from '../logic/hex.ts';
import { UNIT_LIFT, tileCenter } from './battleView.ts';

/** Total lifetime of a popup. */
const POPUP_MS = 1000;
/** Fraction of the lifetime spent fully opaque before fading. */
const HOLD = 0.5;
/** How far a popup rises over its lifetime, in hex sizes. */
const RISE = 0.5;
/** Vertical gap between popups stacked on the same tile, in hex sizes. */
const STACK = 0.45;

const STYLE = {
  damage: { fill: 0xff5a5a, size: 0.55 },
  status: { fill: 0xffd34d, size: 0.45 },
  quiet: { fill: 0xd0d0d0, size: 0.4 },
} as const;

/** The popups one event produces: text, where, and how it looks. */
function popupsFor(event: TickEvent, actorPos: Hex | undefined): [string, Hex, keyof typeof STYLE][] {
  if (event.type === 'move') return event.moved ? [] : [['blocked', event.from, 'quiet']];
  if (event.hits.length === 0) return actorPos ? [['miss', actorPos, 'quiet']] : [];
  return event.hits.flatMap((h): [string, Hex, keyof typeof STYLE][] => [
    [`-${h.damage}`, h.pos, 'damage'],
    ...(h.killed ? [['KO', h.pos, 'status'] as [string, Hex, 'status']] : []),
    ...(h.interrupted ? [['interrupted!', h.pos, 'status'] as [string, Hex, 'status']] : []),
  ]);
}

/**
 * Spawns the popups for `event` into `layer` (which must share the board's transform; its
 * scale is the hex size in pixels). `actorPos` places a "miss" over the attacker.
 */
export function spawnPopups(layer: Container, ticker: Ticker, event: TickEvent, actorPos?: Hex): void {
  const size = layer.scale.x;
  for (const [text, at, kind] of popupsFor(event, actorPos)) {
    const key = `${at.q},${at.r}`;
    const stacked = layer.children.filter((c) => c.label === key).length;
    const style = STYLE[kind];
    const popup = new Text({
      text,
      style: {
        fill: style.fill,
        fontSize: Math.max(14, size * style.size),
        fontFamily: 'monospace',
        fontWeight: 'bold',
        stroke: { color: 0x000000, width: Math.max(3, size * 0.08) },
        dropShadow: { color: 0x000000, alpha: 0.6, blur: 2, distance: 2 },
      },
    });
    popup.label = key;
    popup.scale.set(1 / size); // crisp text at the board's scale
    popup.anchor.set(0.5, 1);
    const c = tileCenter(at);
    const y0 = c.y - UNIT_LIFT - 0.55 - stacked * STACK;
    popup.position.set(c.x, y0);
    layer.addChild(popup);

    const born = performance.now();
    const update = () => {
      const t = (performance.now() - born) / POPUP_MS;
      if (popup.destroyed || t >= 1) {
        ticker.remove(update);
        if (!popup.destroyed) popup.destroy();
        return;
      }
      popup.alpha = t < HOLD ? 1 : 1 - (t - HOLD) / (1 - HOLD);
      popup.y = y0 - RISE * t;
    };
    ticker.add(update);
  }
}
