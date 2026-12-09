// Numbers that ease towards their latest target. The battle view redraws from scratch on every
// change, so what should move smoothly between redraws (positions, poses) lives in one of these.

export interface Tween {
  from: readonly number[];
  to: readonly number[];
  start: number;
  ms: number;
  /** Steady speed instead of fast-then-settling: something shoved that hits at full speed. */
  linear?: boolean;
}

export function tweenTo(to: readonly number[]): Tween {
  return { from: to, to, start: 0, ms: 1 };
}

/** The numbers right now: fast at first, then settling (or steady, if `linear`). */
export function tweenNow(t: Tween, now = performance.now()): number[] {
  const left = 1 - Math.min(1, (now - t.start) / t.ms);
  const k = t.linear ? 1 - left : 1 - left * left * left;
  return t.to.map((v, i) => t.from[i]! + (v - t.from[i]!) * k);
}

/** Heads for a new target from wherever the tween is now. Does nothing if that's already the target. */
export function retarget(t: Tween, to: readonly number[], ms: number, linear = false): void {
  if (to.every((v, i) => v === t.to[i])) return;
  const now = performance.now();
  t.from = tweenNow(t, now);
  t.to = to;
  t.start = now;
  t.ms = ms;
  t.linear = linear;
}
