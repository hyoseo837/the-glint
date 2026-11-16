// Action keywords and the rules attached to them. See docs/design/keywords.md.

export type Keyword =
  | 'unflinching' // on a wound-up action: ordinary hits don't interrupt it
  | 'chip' // on a hit: never interrupts
  | 'breaker' // on a hit: interrupts even unflinching
  | 'committed'; // on a skill with a cooldown: the cooldown starts even if the action is interrupted

export function validateKeywords(keywords: readonly Keyword[] = []): void {
  if (keywords.includes('chip') && keywords.includes('breaker')) {
    throw new Error('An action cannot be both chip and breaker');
  }
}

/** Does a hit with `hit` keywords interrupt a unit winding up an action with `windup` keywords? */
export function interrupts(hit: readonly Keyword[] = [], windup: readonly Keyword[] = []): boolean {
  if (hit.includes('chip')) return false;
  if (hit.includes('breaker')) return true;
  return !windup.includes('unflinching');
}
