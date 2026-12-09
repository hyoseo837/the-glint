// The meta tree screen: nodes and links on a map you drag and zoom. Reads state only; picking goes through callbacks.
// Built for about a thousand nodes: nodes are sprites sharing a few small textures (one per size, look and color),
// links are drawn once per tree with only the lit ones redrawn after a pick, and panning or zooming only moves the
// world (a render group). Hover and taps find the nearest node by a plain scan.

import { Container, Graphics, type Renderer, Sprite, Text, type Texture } from 'pixi.js';
import type { Spot } from '../content/treeLayout.ts';
import type { TreeNode } from '../logic/tree.ts';

/** picked; open = can be picked now; near = connected but too expensive (or the tree is locked); locked = not connected. */
export type NodeLook = 'picked' | 'open' | 'near' | 'locked';

export interface TreeScene {
  nodes: TreeNode[];
  layout: Map<string, Spot>;
  look: (id: string) => NodeLook;
  /** Shown on big nodes once zoomed in. */
  name: (n: TreeNode) => string;
  /** Each direction's spoke, in degrees clockwise from straight up: drawn as a faint coloured slice with its name. */
  angles: Record<string, number>;
}

export interface TreeView {
  /** Redraws nodes and links: after a pick, or for another tree. */
  draw(scene: TreeScene): void;
  /** Rings: the hovered node, the selected one, and the ones that share a keyword with the hovered one. */
  mark(hovered: string | null, selected: string | null, glow: string[]): void;
  /** Moves the camera to a spot, at the opening zoom. */
  center(spot: Spot): void;
}

// ponytail: placeholder colors per direction, until art.
const COLORS: Record<string, number> = { Warrior: 0xe05a47, Rogue: 0xb070e0, Archer: 0x5ad17a, Mage: 0x4f8cff, Cleric: 0xf2c94c, Engineer: 0xff8a3c };
const TRUNK_COLOR = 0xd8d8e0;
const LINK = 0x3a3a4a;
const BACKGROUND = 0x15151c;
const GOLD = 0xffc94a;
const RADIUS = { root: 16, major: 17, minor: 10 };
const ZOOM = { max: 2.5, open: 1, labels: 0.55, names: 0.35 };
/** Half of each direction's slice of the ring, in degrees (a little under 30, so slices don't touch). */
const SLICE = 27;
/** A press that moves further than this (in pixels) is a drag, not a tap. */
const DRAG_PX = 6;
/** Taps this close to a node (in pixels) count as on it, however far out you've zoomed. */
const REACH_PX = 14;

const colorOf = (n: TreeNode) => (n.direction ? (COLORS[n.direction] ?? TRUNK_COLOR) : TRUNK_COLOR);

export function createTreeView(root: Container, renderer: Renderer, screen: () => { width: number; height: number }, on: { hover: (id: string | null) => void; select: (id: string | null) => void }): TreeView {
  const canvas = renderer.canvas;
  const world = new Container({ isRenderGroup: true });
  const slices = new Graphics();
  const links = new Graphics();
  const lit = new Graphics();
  const dots = new Container();
  const rings = new Graphics();
  const labels = new Container();
  const directionNames = new Container();
  world.addChild(slices, links, lit, dots, rings, labels, directionNames);
  root.addChild(world);
  let scene: TreeScene | null = null;
  let byId = new Map<string, TreeNode>();
  /** The tree the sprites, labels and dim links were made for. */
  let builtFor: TreeNode[] | null = null;
  const sprites = new Map<string, Sprite>();
  const names = new Map<string, Text>();
  /** How far out the tree reaches, so zooming out stops once all of it fits. */
  let reach = 1000;
  /** Each direction's name and where it goes: just inside its first nodes when zoomed in, mid-slice when zoomed out. */
  let directionSpots: { text: Text; near: Spot; far: Spot }[] = [];
  const minZoom = () => {
    const { width, height } = screen();
    return Math.min(ZOOM.open, (0.95 * Math.min(width, height)) / (2 * reach));
  };
  /** Direction names stay the same size on screen, and move out to the middle of their slice when zoomed out. */
  const placeNames = (s: number) => {
    for (const { text, near, far } of directionSpots) {
      const at = s >= ZOOM.names ? near : far;
      text.position.set(at.x, at.y);
      text.scale.set(1 / s);
    }
  };

  /** One small texture per size, look and color, shared by every node that looks like that. Made at 3x, to stay sharp zoomed in. */
  const textures = new Map<string, Texture>();
  const textureFor = (n: TreeNode, state: NodeLook): Texture => {
    const color = colorOf(n);
    const key = `${n.kind} ${state} ${color}`;
    let t = textures.get(key);
    if (!t) {
      const g = new Graphics().circle(0, 0, RADIUS[n.kind]);
      if (state === 'picked') g.fill(color).stroke({ width: 2, color: 0xffffff, alpha: 0.8 });
      else if (state === 'open') g.fill(BACKGROUND).stroke({ width: 3, color: 0xffffff });
      else if (state === 'near') g.fill(BACKGROUND).stroke({ width: 2, color });
      else g.fill(BACKGROUND).stroke({ width: 2, color, alpha: 0.35 });
      t = renderer.generateTexture({ target: g, resolution: 3, antialias: true });
      g.destroy();
      textures.set(key, t);
    }
    return t;
  };

  const zoomTo = (scale: number, at: Spot) => {
    const s = Math.min(ZOOM.max, Math.max(minZoom(), scale));
    const k = s / world.scale.x;
    world.position.set(at.x - (at.x - world.x) * k, at.y - (at.y - world.y) * k);
    world.scale.set(s);
    labels.visible = s >= ZOOM.labels;
    placeNames(s);
  };

  /** The node under a point on the screen, if any. */
  const nodeAt = (p: Spot): string | null => {
    if (!scene) return null;
    const s = world.scale.x;
    const x = (p.x - world.x) / s;
    const y = (p.y - world.y) / s;
    let best: string | null = null;
    let bestD = Infinity;
    for (const n of scene.nodes) {
      const at = scene.layout.get(n.id)!;
      const d = Math.hypot(at.x - x, at.y - y);
      if (d < bestD && d <= Math.max(RADIUS[n.kind], REACH_PX / s)) [best, bestD] = [n.id, d];
    }
    return best;
  };

  // Input: drag to pan, wheel or pinch to zoom, tap to select, hover (mouse) to look.
  const down = new Map<number, Spot>();
  let dragged = false;
  let start: Spot = { x: 0, y: 0 };
  const point = (e: PointerEvent | WheelEvent): Spot => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (!root.visible) return;
    down.set(e.pointerId, point(e));
    if (down.size === 1) [dragged, start] = [false, point(e)];
    else dragged = true; // a second finger: pinch, never a tap
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!root.visible) return;
    const p = point(e);
    const was = down.get(e.pointerId);
    if (!was) {
      if (e.pointerType === 'mouse') {
        const id = nodeAt(p);
        canvas.style.cursor = id ? 'pointer' : 'grab';
        on.hover(id);
      }
      return;
    }
    if (down.size === 1) {
      if (Math.hypot(p.x - start.x, p.y - start.y) > DRAG_PX) dragged = true;
      if (dragged) world.position.set(world.x + p.x - was.x, world.y + p.y - was.y);
    } else if (down.size === 2) {
      const other = [...down.entries()].find(([id]) => id !== e.pointerId)![1];
      const before = Math.hypot(was.x - other.x, was.y - other.y);
      const after = Math.hypot(p.x - other.x, p.y - other.y);
      world.position.set(world.x + (p.x - was.x) / 2, world.y + (p.y - was.y) / 2);
      if (before > 0) zoomTo(world.scale.x * (after / before), { x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 });
    }
    down.set(e.pointerId, p);
  });
  const up = (e: PointerEvent, tap: boolean) => {
    if (!down.delete(e.pointerId) || !root.visible) return;
    if (tap && !dragged && down.size === 0) on.select(nodeAt(point(e)));
  };
  canvas.addEventListener('pointerup', (e) => up(e, true));
  canvas.addEventListener('pointercancel', (e) => up(e, false));
  canvas.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && root.visible && on.hover(null));
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!root.visible) return;
      e.preventDefault();
      zoomTo(world.scale.x * Math.exp(-e.deltaY * 0.0015), point(e));
    },
    { passive: false },
  );

  /** Sprites, labels and dim links: once per tree. */
  const build = (nodes: TreeNode[], layout: Map<string, Spot>, name: (n: TreeNode) => string, angles: Record<string, number>) => {
    builtFor = nodes;
    byId = new Map(nodes.map((n) => [n.id, n]));
    for (const layer of [dots, labels, directionNames]) layer.removeChildren().forEach((c) => c.destroy());
    const out = (n: TreeNode) => Math.hypot(layout.get(n.id)!.x, layout.get(n.id)!.y);
    reach = Math.max(...nodes.map(out)) + 60;
    // A faint slice of the ring per direction, from just inside its first nodes to just past its last, with its name.
    slices.clear();
    directionSpots = [];
    for (const [direction, deg] of Object.entries(angles)) {
      const own = nodes.filter((n) => n.direction === direction).map(out);
      if (!own.length) continue;
      const [inner, outer] = [Math.min(...own) - 50, Math.max(...own) + 50];
      const [a, b] = [((deg - SLICE - 90) * Math.PI) / 180, ((deg + SLICE - 90) * Math.PI) / 180];
      slices
        .moveTo(Math.cos(a) * inner, Math.sin(a) * inner)
        .arc(0, 0, outer, a, b)
        .arc(0, 0, inner, b, a, true)
        .closePath()
        .fill({ color: COLORS[direction] ?? TRUNK_COLOR, alpha: 0.07 });
      const spot = (r: number): Spot => ({ x: Math.sin((deg * Math.PI) / 180) * r, y: -Math.cos((deg * Math.PI) / 180) * r });
      const text = new Text({ text: direction, style: { fill: COLORS[direction] ?? TRUNK_COLOR, fontSize: 15, fontWeight: '700', fontFamily: 'system-ui, sans-serif', stroke: { color: BACKGROUND, width: 5 } }, resolution: 2 });
      text.anchor.set(0.5);
      directionNames.addChild(text);
      directionSpots.push({ text, near: spot(inner - 6), far: spot((inner + outer) / 2) });
    }
    placeNames(world.scale.x);
    sprites.clear();
    names.clear();
    links.clear();
    for (const n of nodes) {
      const at = layout.get(n.id)!;
      for (const p of n.parents ?? []) links.moveTo(layout.get(p)!.x, layout.get(p)!.y).lineTo(at.x, at.y);
      const sprite = new Sprite();
      sprite.anchor.set(0.5);
      sprite.position.set(at.x, at.y);
      dots.addChild(sprite);
      sprites.set(n.id, sprite);
      if (n.kind === 'minor') continue;
      // ponytail: one Text per big node; switch to BitmapText if there are ever thousands.
      const label = new Text({ text: name(n), style: { fill: 0xe6e6ee, fontSize: 13, fontFamily: 'system-ui, sans-serif', stroke: { color: BACKGROUND, width: 4 } }, resolution: 2 });
      // Trunk names go on the outer side of their node, away from the links in the middle; others below.
      const d = Math.hypot(at.x, at.y);
      if (n.direction || !d) {
        label.anchor.set(0.5, 0);
        label.position.set(at.x, at.y + RADIUS[n.kind] + 4);
      } else {
        label.anchor.set(0.5);
        label.position.set(at.x + (at.x / d) * (RADIUS[n.kind] + 14), at.y + (at.y / d) * (RADIUS[n.kind] + 12));
      }
      labels.addChild(label);
      names.set(n.id, label);
    }
    links.stroke({ width: 3, color: LINK });
  };

  return {
    draw(next) {
      scene = next;
      const { nodes, layout, look } = next;
      if (nodes !== builtFor) build(nodes, layout, next.name, next.angles);
      // After a pick, only textures swap and the lit links (both ends picked) are redrawn, per color.
      const looks = new Map(nodes.map((n) => [n.id, look(n.id)]));
      const litBy = new Map<number, [Spot, Spot][]>();
      for (const n of nodes) {
        const state = looks.get(n.id)!;
        const sprite = sprites.get(n.id)!;
        sprite.texture = textureFor(n, state);
        const label = names.get(n.id);
        if (label) label.alpha = state === 'locked' ? 0.55 : 1;
        if (state !== 'picked') continue;
        for (const p of n.parents ?? []) if (looks.get(p) === 'picked') litBy.set(colorOf(n), [...(litBy.get(colorOf(n)) ?? []), [layout.get(p)!, layout.get(n.id)!]]);
      }
      lit.clear();
      for (const [color, segments] of litBy) {
        for (const [a, b] of segments) lit.moveTo(a.x, a.y).lineTo(b.x, b.y);
        lit.stroke({ width: 5, color });
      }
    },

    mark(hovered, selected, glow) {
      rings.clear();
      if (!scene) return;
      const ring = (id: string | null, extra: number, width: number, color: number) => {
        const n = id && byId.get(id);
        if (!n) return;
        const { x, y } = scene!.layout.get(n.id)!;
        rings.circle(x, y, RADIUS[n.kind] + extra).stroke({ width, color });
      };
      for (const id of glow) ring(id, 6, 3, GOLD);
      ring(selected, 8, 4, GOLD);
      ring(hovered, 5, 2, 0xffffff);
    },

    center(spot) {
      const { width, height } = screen();
      world.scale.set(ZOOM.open);
      world.position.set(width / 2 - spot.x * ZOOM.open, height / 2 - spot.y * ZOOM.open);
      labels.visible = ZOOM.open >= ZOOM.labels;
      placeNames(ZOOM.open);
    },
  };
}
