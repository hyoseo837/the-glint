// Floating combat text ("-3", "interrupted!", "KO"). Lives in its own layer, so it outlasts
// redraws and ticks: each popup rises, holds, then fades out over POPUP_MS.

import { type Container, type Ticker, Text } from 'pixi.js';
import type { TickEvent } from '../logic/battle.ts';
import type { StatusId } from '../logic/statuses.ts';
import type { StrikeKind } from '../logic/triggers.ts';
import type { Hex } from '../logic/hex.ts';
import { UNIT_LIFT, tileCenter } from './board.ts';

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
  /** An interrupt. */
  triumph: { fill: 0xffe06a, size: 0.65 },
  quiet: { fill: 0xd0d0d0, size: 0.4 },
  heal: { fill: 0x5ad17a, size: 0.5 },
  /** Block gained and Block soaking a hit: silver, like the icon. */
  block: { fill: 0xdfe7f2, size: 0.5 },
} as const;

/** `stackOn`: the tile whose pile of popups it joins, when not its own (a pushed unit's: where it lands). */
type Popup = [text: string, at: Hex, kind: keyof typeof STYLE, stackOn?: Hex];

/** Text shown when a hit applies a status. */
const STATUS_TEXT: Record<StatusId, string> = {
  rooted: 'netted!',
  dazed: 'dazed!',
  marked: 'marked',
  rage: 'grows',
  vulnerable: 'vulnerable!',
  brittle: 'brittle!',
  bleed: 'bleed!',
  chilled: 'chilled!',
  sealed: 'sealed!',
  afterimage: 'marked!',
  steadied: 'steady',
  tripped: 'tripped!',
  floored: 'floored!',
  held: '',
  poison: 'poisoned',
  burn: 'burning',
  frozen: 'frozen!',
  hidden: 'hidden',
  impaled: 'impaled',
  grabbed: 'grabbed!',
  pushed: '',
  weakened: 'weakened!',
};

const STRIKE_TEXT: Record<StrikeKind, string> = { echo: '-# echo', tremor: '-# tremor', blast: '-# boom', mark: '-# BOOM', strikeBack: '-# thorns', slam: '-# slam!', turncoat: '-# oops!', drain: '-# blood', burst: '-# burst!', bleed: '-# bleed', overkill: '-# overkill', poison: '-# poison', burn: '-# burn' };

/** The popups one event produces: text, where, and how it looks. */
function popupsFor(event: TickEvent, actorPos: Hex | undefined): Popup[] {
  // A push that couldn't move it shows as its collision, not as a blocked step.
  if (event.type === 'move') return event.moved || event.actionId === 'push' ? [] : [['blocked', event.from, 'quiet']];
  if (event.type === 'shove' || event.type === 'stagger' || event.type === 'gone') return [];
  if (event.type === 'summon') return [['called!', event.pos, 'status']];
  if (event.type === 'heal') return [[`+${event.amount}`, event.pos, 'heal']];
  if (event.type === 'block') return [[`+${event.amount} Block`, event.pos, 'block']];
  if (event.type === 'strike') {
    return event.hits.flatMap((h, i): Popup[] => [
      ...(h.blocked ? [['shield!', h.pos, 'status'] as Popup] : h.damage || !h.absorbed ? [[STRIKE_TEXT[event.kind].replace('#', String(h.damage)), h.pos, 'damage'] as Popup] : []),
      ...(h.absorbed ? [[`-${h.absorbed}`, h.pos, 'block'] as Popup] : []),
      ...(h.killed ? [['KO', h.pos, 'status'] as Popup] : []),
      ...(i === 0 && !h.killed ? (event.statuses ?? []).filter((s) => STATUS_TEXT[s]).map((s): Popup => [STATUS_TEXT[s], h.pos, 'status']) : []),
    ]);
  }
  if (event.hits.length === 0) return actorPos ? [['miss', actorPos, 'quiet']] : [];
  const lifesteal: Popup[] = event.healed > 0 && actorPos ? [[`+${event.healed}`, actorPos, 'heal']] : [];
  return lifesteal.concat(event.hits.flatMap((h) => {
    // Text goes where the hit landed: a knocked-back unit slides out from under it (D-107). It stacks with what
    // happens where the unit lands, so the collision's numbers go above it instead of on top of it.
    const at = h.pos;
    const out: Popup[] = [];
    if (h.blocked) out.push([h.evaded ? 'dodged!' : 'shield!', at, 'status', h.knockedTo ?? undefined]);
    else if (h.damage || !h.absorbed) out.push([h.crit ? `-${h.damage} crit!` : `-${h.damage}`, at, 'damage', h.knockedTo ?? undefined]);
    if (h.absorbed) out.push([h.crit ? `-${h.absorbed} crit!` : `-${h.absorbed}`, at, 'block', h.knockedTo ?? undefined]);
    if (h.killed) out.push(['KO', at, 'status']);
    if (h.interrupted) out.push(['interrupted!', at, 'triumph']);
    for (const s of h.statuses) out.push([STATUS_TEXT[s], at, 'status']);
    return out;
  }));
}

/**
 * Spawns the popups for `event` into `layer` (which must share the board's transform; its
 * scale is the hex size in pixels). `actorPos` places a "miss" over the attacker.
 */
export function spawnPopups(layer: Container, ticker: Ticker, event: TickEvent, actorPos?: Hex): void {
  for (const [text, at, kind, stackOn = at] of popupsFor(event, actorPos)) spawnText(layer, ticker, text, at, kind, stackOn);
}

/** One rising line of text over a tile (e.g. "Kick mastered!"). */
export function spawnText(layer: Container, ticker: Ticker, text: string, at: Hex, kind: keyof typeof STYLE, stackOn = at): void {
  const size = layer.scale.x;
  {
    const key = `${stackOn.q},${stackOn.r}`;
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
