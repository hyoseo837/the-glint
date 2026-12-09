// Hover with a mouse, or tap and hold on touch, to find out more. A hold never counts as a tap.

import type { Container, FederatedPointerEvent } from 'pixi.js';

const HOLD_MS = 350;

export interface Hover {
  over: () => void;
  out: () => void;
  tap?: () => void;
}

/** The hover/hold/tap logic, the same for Pixi objects and DOM elements. */
function handlers({ over, out, tap }: Hover) {
  let timer = 0;
  let held = false;
  const stop = () => {
    window.clearTimeout(timer);
    if (held) out();
  };
  return {
    enter: (mouse: boolean) => mouse && over(),
    leave: (mouse: boolean) => (mouse ? out() : stop()),
    down: (mouse: boolean) => {
      held = false;
      window.clearTimeout(timer);
      if (mouse) return;
      timer = window.setTimeout(() => {
        held = true;
        over();
      }, HOLD_MS);
    },
    up: (mouse: boolean) => !mouse && stop(),
    tap: () => !held && tap?.(),
  };
}

export function hoverable(target: Container, hover: Hover): void {
  const h = handlers(hover);
  const mouse = (e: FederatedPointerEvent) => e.pointerType === 'mouse';
  target.eventMode = 'static';
  target.cursor = hover.tap ? 'pointer' : 'default';
  target.on('pointerover', (e) => h.enter(mouse(e)));
  target.on('pointerout', (e) => h.leave(mouse(e)));
  target.on('pointerdown', (e) => h.down(mouse(e)));
  target.on('pointerup', (e) => h.up(mouse(e)));
  target.on('pointerupoutside', (e) => h.up(mouse(e)));
  target.on('pointertap', h.tap);
}

export function hoverableElement(target: HTMLElement, hover: Hover): void {
  const h = handlers(hover);
  const mouse = (e: PointerEvent) => e.pointerType === 'mouse';
  target.addEventListener('pointerenter', (e) => h.enter(mouse(e)));
  target.addEventListener('pointerleave', (e) => h.leave(mouse(e)));
  target.addEventListener('pointerdown', (e) => h.down(mouse(e)));
  target.addEventListener('pointerup', (e) => h.up(mouse(e)));
  target.addEventListener('pointercancel', (e) => h.up(mouse(e)));
  target.addEventListener('click', h.tap);
}
