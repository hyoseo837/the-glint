// Action keywords and the rules attached to them. See docs/design/keywords.md.

export type Keyword =
  | 'unflinching' // on a wound-up action: ordinary hits don't interrupt it
  | 'chip'; // on a hit: never interrupts

/** Does a hit with `hit` keywords interrupt a unit winding up an action with `windup` keywords? */
export function interrupts(hit: readonly Keyword[] = [], windup: readonly Keyword[] = []): boolean {
  return !hit.includes('chip') && !windup.includes('unflinching');
}
