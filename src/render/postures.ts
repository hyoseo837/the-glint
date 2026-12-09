// How enemies look while they fight: the posture that tells the player what's coming, and the
// glint on the tick it lands. Placeholder shapes until there's art. See docs/design/combat.md.

import { Container, Graphics } from 'pixi.js';
import { type Battle, type TickEvent, type Unit, phaseOf, ticksToStrike } from '../logic/battle.ts';
import { type Tween, retarget, tweenNow, tweenTo } from './tween.ts';

/** Screen offset, in hex sizes, of a point `along` the unit's facing, to its `side`, and `up` off the ground. */
export type Project = (along: number, side: number, up: number) => [x: number, y: number];

// A pose, in hex sizes: where the body leans to, then the weapon's grip and its head.
//                 body: along, up │ grip: along, side, up │ head: along, side, up
type Pose = readonly [number, number, number, number, number, number, number, number];
interface Look {
  /** Not attacking. */
  rest: Pose;
  /** First windup tick: a big, obvious change from rest. Later ticks move on towards `apex`. */
  raise: Pose;
  /** Last windup tick. */
  apex: Pose;
  /** The hit lands this tick (the glint is on the weapon's head). */
  ready: Pose;
  /** The hit landing. */
  strike: Pose;
  /** Recovering: the opening. */
  spent: Pose;
  /** Just interrupted. */
  stagger: Pose;
}
type PoseName = keyof Look;

/** Keyed by the attack's id. Enemies whose attack isn't here have no posture yet. */
const LOOKS: Record<string, Look> = {
  // Goblin: the club goes back over the shoulder, then straight overhead, then down on the front tile.
  smash: {
    rest: [0, 0.55, 0.15, 0.4, 0.35, 0.75, 0.55, 0.15],
    raise: [-0.15, 0.55, -0.2, 0.35, 0.85, -0.85, 0.5, 1.2],
    apex: [-0.1, 0.65, -0.1, 0, 1.0, -0.4, 0, 1.7],
    ready: [0.12, 0.72, 0.12, 0, 1.05, 0.3, 0, 1.75],
    strike: [0.4, 0.45, 0.65, 0, 0.45, 1.6, 0, 0.1],
    spent: [0.25, 0.38, 0.6, 0, 0.35, 1.35, 0, 0.02],
    stagger: [-0.45, 0.5, -0.3, 0.45, 0.4, -1.0, 0.8, 0.5],
  },
};

const POSE_MS: Partial<Record<PoseName, number>> = { strike: 110, stagger: 110 };
const DEFAULT_POSE_MS = 220;
/** How far the goblin trembles while the club is up, in hex sizes. It freezes for the glint. */
const TREMBLE = 0.025;

const SKIN = 0x7fb04f;
const SKIN_DARK = 0x4f7a2e;
const WOOD = 0x9a6a3a;
const WOOD_DARK = 0x5c3d1e;
/** Outline of whoever's glint is showing, so it's clear whose it is in a crowd. */
const GLINT_EDGE = 0xfff3c8;

export function lookOf(unit: Unit): Look | undefined {
  if (unit.team !== 'enemy') return undefined;
  return unit.skills.map((a) => LOOKS[a.id]).find((l) => l);
}

// The brawl prototype's goblin swings the same club.
LOOKS['swing wide'] = LOOKS.smash!;

/** Animation that has to survive redraws. Units are new objects in every fight, so it starts fresh. */
interface Memory {
  pose: Tween;
  /** The tick whose hit has already been shown: the weapon stays down for the rest of it. */
  struckTick: number;
  /** When the glint appeared, or null. */
  glintSince: number | null;
}
const memories = new WeakMap<Unit, Memory>();

function poseName(unit: Unit, battle: Battle, event: TickEvent | undefined, memory: Memory): PoseName {
  if (event?.type === 'hit') {
    if (event.unitId === unit.id) return 'strike';
    if (event.hits.some((h) => h.unitId === unit.id && h.interrupted)) return 'stagger';
  }
  if (memory.struckTick === battle.tick) return 'spent';
  const ticks = ticksToStrike(unit);
  if (ticks === 0) return 'ready';
  if (ticks !== null) return 'raise';
  return phaseOf(unit) && unit.current?.action.effect?.type === 'hit' ? 'spent' : 'rest';
}

/**
 * Adds the enemy's figure to `parent`, and its glint (if any) to `above`. Both must be centered on
 * the unit's tile and scaled to pixels; `size` is the hex size in pixels. `down` is how far the
 * unit faces towards the camera (-1 away, 1 towards), `right` how far it faces right.
 */
export function drawPosture(
  parent: Container,
  above: Container,
  unit: Unit,
  look: Look,
  battle: Battle,
  event: TickEvent | undefined,
  size: number,
  project: Project,
  right: number,
  down: number,
): void {
  let memory = memories.get(unit);
  if (!memory) memories.set(unit, (memory = { pose: tweenTo(look.rest), struckTick: -1, glintSince: null }));
  const name = poseName(unit, battle, event, memory);
  if (name === 'strike') memory.struckTick = battle.tick;

  let target = look[name];
  let trembling = 0;
  if (name === 'raise') {
    // From the first windup tick (raise) to the last (apex).
    const { elapsed, action } = unit.current!;
    const k = action.windup > 1 ? elapsed / (action.windup - 1) : 1;
    target = look.raise.map((v, i) => v + (look.apex[i]! - v) * k) as unknown as Pose;
    trembling = k;
  }
  const tween = memory.pose;
  retarget(tween, target, POSE_MS[name] ?? DEFAULT_POSE_MS);

  const glinting = name === 'ready';
  const club = drawClub(size, glinting ? GLINT_EDGE : WOOD_DARK);
  const body = drawGoblin(size, right, down, glinting ? GLINT_EDGE : SKIN_DARK);
  if (name === 'spent') body.tint = 0x9a9a9a;
  // Weapons held towards the camera are drawn over the body, others behind it.
  const inFront = look[name][5] * down + look[name][6] * right >= -0.01;
  parent.addChild(...(inFront ? [body, club] : [club, body]));

  const place = () => {
    const now = performance.now();
    const p = tweenNow(tween, now);
    const wobble = trembling * TREMBLE * Math.sin(now / 18) * size;
    const breath = name === 'spent' ? 0.05 * Math.sin(now / 170) : name === 'rest' ? 0.02 * Math.sin(now / 420) : 0;
    const at = (along: number, side: number, up: number) => project(along, side, up).map((v) => v * size) as [number, number];
    const [bx, by] = at(p[0]!, 0, p[1]!);
    body.position.set(bx + wobble, by);
    body.scale.set(1 - breath, 1 + breath);
    const [gx, gy] = at(p[2]!, p[3]!, p[4]!);
    const [hx, hy] = at(p[5]!, p[6]!, p[7]!);
    club.position.set(gx + wobble, gy);
    club.rotation = Math.atan2(hy - gy, hx - gx);
    club.scale.x = Math.hypot(hx - gx, hy - gy) / size;
    return [hx, hy] as const;
  };
  place();
  body.onRender = place;

  if (!glinting) {
    memory.glintSince = null;
    return;
  }
  const since = (memory.glintSince ??= performance.now());
  const glint = new Container();
  const star = drawStar(size);
  const ring = new Graphics().circle(0, 0, size).stroke({ width: size * 0.06, color: 0xffffff });
  glint.addChild(ring, star);
  above.addChild(glint);
  const shine = () => {
    const age = performance.now() - since;
    glint.position.set(...place());
    // Pops in big, then pulses slowly for as long as the player thinks.
    const pop = Math.min(1, age / 260);
    star.scale.set(pop < 1 ? 1.7 * Math.sin(pop * Math.PI * 0.8) : 1 + 0.12 * Math.sin(age / 190));
    star.rotation = (1 - pop) * -0.8;
    const spread = Math.min(1, age / 420);
    ring.scale.set(0.15 + spread * 0.9);
    ring.alpha = 1 - spread;
  };
  shine();
  glint.onRender = shine;
}

/** A club lying along +x, one hex size long, grip at the origin. */
function drawClub(size: number, edge: number): Graphics {
  const s = size;
  return new Graphics()
    .poly([-0.12 * s, -0.05 * s, 0.45 * s, -0.08 * s, 0.6 * s, -0.19 * s, 1.0 * s, -0.22 * s, 1.1 * s, -0.12 * s, 1.1 * s, 0.12 * s, 1.0 * s, 0.22 * s, 0.6 * s, 0.19 * s, 0.45 * s, 0.08 * s, -0.12 * s, 0.05 * s])
    .fill(WOOD)
    .stroke({ width: 0.05 * s, color: edge, join: 'round' })
    .circle(0.72 * s, -0.07 * s, 0.045 * s)
    .circle(0.92 * s, 0.07 * s, 0.045 * s)
    .fill(WOOD_DARK);
}

/** The goblin's head-body, centered on the origin, looking where it faces. */
function drawGoblin(size: number, right: number, down: number, edge: number): Graphics {
  const s = size;
  const g = new Graphics();
  for (const side of [-1, 1]) {
    g.poly([side * 0.3 * s, -0.22 * s, side * 0.82 * s, -0.34 * s, side * 0.4 * s, 0.08 * s])
      .fill(SKIN)
      .stroke({ width: 0.06 * s, color: edge, join: 'round' });
  }
  g.circle(0, 0, 0.45 * s).fill(SKIN).stroke({ width: 0.07 * s, color: edge });
  if (down < -0.1) return g; // facing away: no face
  // Two eyes from the front, one in profile; the nose points where it looks.
  const eyes = Math.abs(down) < 0.1 ? [0] : [-0.15, 0.15];
  for (const e of eyes) g.ellipse((right * 0.2 + e) * s, (-0.1 + down * 0.06) * s, 0.09 * s, 0.11 * s);
  g.fill(0xffe06a);
  for (const e of eyes) g.circle((right * 0.24 + e) * s, (-0.08 + down * 0.08) * s, 0.045 * s);
  g.fill(0x1a1a1a);
  return g.ellipse(right * 0.42 * s, (0.06 + down * 0.1) * s, 0.15 * s, 0.1 * s).fill(SKIN_DARK);
}

/** The glint: a four-pointed star with a soft glow. */
function drawStar(size: number): Container {
  const s = size;
  const glow = new Graphics()
    .circle(0, 0, 0.5 * s)
    .fill({ color: 0xffe9a0, alpha: 0.16 })
    .circle(0, 0, 0.3 * s)
    .fill({ color: 0xfff3c8, alpha: 0.3 });
  glow.blendMode = 'add';
  const rays = new Graphics()
    .star(0, 0, 4, 0.38 * s, 0.08 * s, Math.PI / 4)
    .fill(0xffe9a0)
    .star(0, 0, 4, 0.75 * s, 0.1 * s)
    .fill(0xffffff);
  const star = new Container();
  star.addChild(glow, rays);
  return star;
}
