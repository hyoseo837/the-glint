// The meta tree screen: nodes and links on a map you drag and zoom. Reads state only; picking goes through callbacks.
// Built for about a thousand nodes: nodes are sprites sharing a few small textures (one per size, look and color),
// links are drawn once per tree with only the lit ones redrawn after a pick, and panning or zooming only moves the
// world (a render group). Hover and taps find the nearest node by a plain scan.

import { Container, Graphics, type Renderer, Sprite, Text, type Texture } from 'pixi.js';
import type { Spot } from '../content/treeLayout.ts';
import type { TreeNode } from '../logic/tree.ts';

/** picked; open = can be picked now; near = connected but too expensive (or the tree is locked); locked = not connected. */
/** mastered: picked, with a gold ring (D-125). */
export type NodeLook = 'mastered' | 'picked' | 'open' | 'near' | 'locked';
const owned = (look: NodeLook | undefined) => look === 'picked' || look === 'mastered';

export interface TreeScene {
  nodes: TreeNode[];
  layout: Map<string, Spot>;
  look: (id: string) => NodeLook;
  /** Shown on big nodes once zoomed in. */
  name: (n: TreeNode) => string;
  /** How far an owned node's mastery is, 0 to 1; null: it has none, or isn't owned. */
  mastery?: (id: string) => number | null;
  /** Words on the map that aren't nodes: the directions' names. */
  titles?: (Spot & { text: string })[];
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
const RADIUS = { root: 16, major: 17, capstone: 22, minor: 10, notable: 14, oath: 15 };
/** The pinned node and keyword matches. Gold is for mastery only. */
const MARK = 0x6fe0ff;
/** How far a link bows out from the straight line, as a share of its length. */
const BEND = 0.08;
/** An oath's outline: it's a price, not a prize. */
const OATH = 0xe05a47;
const ZOOM = { max: 2.5, open: 1, labels: 0.55 };
/** A press that moves further than this (in pixels) is a drag, not a tap. */
const DRAG_PX = 6;
/** Taps this close to a node (in pixels) count as on it, however far out you've zoomed. */
const REACH_PX = 14;

/** A link as a gentle curve. */
function curve(g: Graphics, a: Spot, b: Spot): void {
  // Which side it bows to varies from link to link, the same every time.
  const bend = Math.sin(a.x * 3 + b.y * 7) < 0 ? -BEND : BEND;
  g.moveTo(a.x, a.y).quadraticCurveTo((a.x + b.x) / 2 - (b.y - a.y) * bend, (a.y + b.y) / 2 + (b.x - a.x) * bend, b.x, b.y);
}

const colorOf = (n: TreeNode) => (n.direction ? (COLORS[n.direction] ?? TRUNK_COLOR) : TRUNK_COLOR);

export function createTreeView(root: Container, renderer: Renderer, screen: () => { width: number; height: number }, on: { hover: (id: string | null) => void; select: (id: string | null) => void }): TreeView {
  const canvas = renderer.canvas;
  const world = new Container({ isRenderGroup: true });
  const links = new Graphics();
  const lit = new Graphics();
  const dots = new Container();
  const progress = new Graphics();
  const rings = new Graphics();
  const labels = new Container();
  world.addChild(links, lit, dots, progress, rings, labels);
  root.addChild(world);
  let scene: TreeScene | null = null;
  let byId = new Map<string, TreeNode>();
  /** The tree the sprites, labels and dim links were made for. */
  let builtFor: TreeNode[] | null = null;
  const sprites = new Map<string, Sprite>();
  const names = new Map<string, Text>();
  /** How far out the tree reaches, so zooming out stops once all of it fits. */
  let reach = 1000;
  const minZoom = () => {
    const { width, height } = screen();
    return Math.min(ZOOM.open, (0.95 * Math.min(width, height)) / (2 * reach));
  };


  /** One small texture per size, look and color, shared by every node that looks like that. Made at 3x, to stay sharp zoomed in. */
  const textures = new Map<string, Texture>();
  const textureFor = (n: TreeNode, state: NodeLook): Texture => {
    const color = colorOf(n);
    const key = `${n.kind} ${state} ${color}`;
    let t = textures.get(key);
    if (!t) {
      // A capstone has a second outline inside, so the three kinds read apart.
      // An oath is a diamond with a red edge.
      const r = RADIUS[n.kind];
      const g = n.kind === 'oath' ? new Graphics().poly([0, -r - 3, r + 3, 0, 0, r + 3, -r - 3, 0]) : new Graphics().circle(0, 0, r);
      if (owned(state)) g.fill(color).stroke({ width: n.kind === 'oath' ? 3 : 2, color: n.kind === 'oath' ? OATH : 0xffffff, alpha: 0.8 });
      if (owned(state)) { /* filled above */ }
      else if (state === 'open') g.fill(BACKGROUND).stroke({ width: 3, color: 0xffffff });
      else if (state === 'near') g.fill(BACKGROUND).stroke({ width: 2, color: n.kind === 'oath' ? OATH : color });
      else g.fill(BACKGROUND).stroke({ width: 2, color: n.kind === 'oath' ? OATH : color, alpha: 0.35 });
      // A capstone and a notable have a second outline: inside a capstone, outside a notable, in the direction's color.
      if (n.kind === 'capstone') g.circle(0, 0, r - 7).stroke({ width: 2, color: owned(state) ? 0xffffff : color, alpha: state === 'locked' ? 0.35 : 1 });
      if (n.kind === 'notable') g.circle(0, 0, r + 4).stroke({ width: 2, color, alpha: state === 'locked' ? 0.35 : 1 });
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
  const build = (nodes: TreeNode[], layout: Map<string, Spot>, name: (n: TreeNode) => string, titles: NonNullable<TreeScene['titles']>) => {
    builtFor = nodes;
    byId = new Map(nodes.map((n) => [n.id, n]));
    for (const layer of [dots, labels]) layer.removeChildren().forEach((c) => c.destroy());
    const out = (n: TreeNode) => Math.hypot(layout.get(n.id)!.x, layout.get(n.id)!.y);
    reach = Math.max(...nodes.map(out)) + 60;
    sprites.clear();
    names.clear();
    links.clear();
    for (const title of titles) {
      const text = new Text({ text: title.text, style: { fill: COLORS[title.text] ?? TRUNK_COLOR, fontSize: 14, fontWeight: 'bold', fontFamily: 'system-ui, sans-serif', stroke: { color: BACKGROUND, width: 4 } }, resolution: 2 });
      text.anchor.set(0.5);
      text.position.set(title.x, title.y);
      labels.addChild(text);
    }
    for (const n of nodes) {
      const at = layout.get(n.id)!;
      for (const p of n.parents ?? []) curve(links, layout.get(p)!, at);
      const sprite = new Sprite();
      sprite.anchor.set(0.5);
      sprite.position.set(at.x, at.y);
      dots.addChild(sprite);
      sprites.set(n.id, sprite);
      if (n.kind === 'minor') continue;
      // ponytail: one Text per big node; switch to BitmapText if there are ever thousands.
      const label = new Text({ text: name(n), style: { fill: 0xe6e6ee, fontSize: 13, fontFamily: 'system-ui, sans-serif', stroke: { color: BACKGROUND, width: 4 } }, resolution: 2 });
      // Trunk names go beside their node, clear of the line it's on; others below.
      if (n.direction) {
        label.anchor.set(0.5, 0);
        label.position.set(at.x, at.y + RADIUS[n.kind] + 4);
      } else {
        label.anchor.set(0, 0.5);
        label.position.set(at.x + RADIUS[n.kind] + 6, at.y);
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
      if (nodes !== builtFor) build(nodes, layout, next.name, next.titles ?? []);
      // After a pick, only textures swap and the lit links (both ends picked) are redrawn, per color.
      const looks = new Map(nodes.map((n) => [n.id, look(n.id)]));
      const litBy = new Map<number, [Spot, Spot][]>();
      for (const n of nodes) {
        const state = looks.get(n.id)!;
        const sprite = sprites.get(n.id)!;
        sprite.texture = textureFor(n, state);
        const label = names.get(n.id);
        if (label) label.alpha = state === 'locked' ? 0.55 : 1;
        if (!owned(state)) continue;
        for (const p of n.parents ?? []) if (owned(looks.get(p))) litBy.set(colorOf(n), [...(litBy.get(colorOf(n)) ?? []), [layout.get(p)!, layout.get(n.id)!]]);
      }
      lit.clear();
      for (const [color, segments] of litBy) {
        for (const [a, b] of segments) curve(lit, a, b);
        lit.stroke({ width: 5, color });
      }
      // Mastery: a thin dim ring that fills with gold clockwise from the top.
      progress.clear();
      for (const n of nodes) {
        const done = next.mastery?.(n.id);
        if (done === null || done === undefined) continue;
        const { x, y } = layout.get(n.id)!;
        const r = RADIUS[n.kind] + 5;
        progress.circle(x, y, r).stroke({ width: 2, color: GOLD, alpha: 0.25 });
        if (done > 0) progress.moveTo(x, y - r).arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, done)).stroke({ width: 3, color: GOLD });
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
      for (const id of glow) ring(id, 9, 3, MARK);
      ring(selected, 10, 4, MARK);
      ring(hovered, 7, 2, 0xffffff);
    },

    center(spot) {
      const { width, height } = screen();
      world.scale.set(ZOOM.open);
      world.position.set(width / 2 - spot.x * ZOOM.open, height / 2 - spot.y * ZOOM.open);
      labels.visible = ZOOM.open >= ZOOM.labels;
    },
  };
}
