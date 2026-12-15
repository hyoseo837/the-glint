// The stat panel (the UI backlog): every stat, always shown; hovering one (holding, on touch) explains where each
// part comes from and what it means in play.

import { type Modifier, type StatId, type Stats, withModifiers } from '../logic/stats.ts';
import { hoverableElement } from '../render/hover.ts';
import type { Card } from './cards.ts';
import { FLAT, STAT_NAMES } from './menu.ts';

/** One place stats come from: the tree, an augment, an item, a potion. */
export interface StatSource {
  label: string;
  modifiers: Modifier[];
}

/** Short names, to fit the panel; the card uses the full ones. */
const SHORT: Partial<Record<StatId, string>> = { cooldownReduction: 'Cooldown', healingBonus: 'Healing', critDamage: 'Crit Dmg', backAttack: 'Back', damageTaken: 'Taken' };

/** What a stat's value means in play. */
function meaning(id: StatId, v: number): string {
  switch (id) {
    case 'maxHp': return 'The most HP you can have.';
    case 'power': return `Every hit deals its share of this: a 100% hit deals ${v}.`;
    case 'defense': return v > 0 ? `You take ${Math.round(100 - 10000 / (100 + v))}% less damage.` : 'You take full damage.';
    case 'cooldownReduction': return `Cooldowns are ${v}% shorter (rounded up).`;
    case 'lifesteal': return `You heal ${v}% of the damage you deal.`;
    case 'tenacity': return `Statuses on you wear off ${v}% sooner.`;
    case 'critDamage': return `A crit deals ${v}% of the hit. Crits come only from sure things (e.g. a Dazed target), never chance.`;
    case 'healingBonus': return `Healing you do is ${v}% stronger.`;
    case 'backAttack': return `A hit from the three tiles behind an enemy deals ${v}% more.`;
    case 'damageTaken': return v > 0 ? `You take ${v}% more damage.` : 'Nothing makes you take more damage.';
    case 'maxMana': return v > 0 ? 'Mana you can hold: every fight starts full, refills 1 a turn.' : 'No Mana: a tree node gives it.';
  }
}

/** The panel: `base` plus every source, each stat a cell. */
export function drawStats(base: Stats, sources: StatSource[], show: (card: Card | null) => void): HTMLElement {
  const total = withModifiers(base, sources.flatMap((s) => s.modifiers));
  const unit = (id: StatId) => (FLAT.includes(id) ? '' : '%');
  const root = document.createElement('div');
  root.className = 'stats';
  for (const id of Object.keys(STAT_NAMES) as StatId[]) {
    const cell = document.createElement('div');
    cell.append(Object.assign(document.createElement('small'), { textContent: SHORT[id] ?? STAT_NAMES[id] }), Object.assign(document.createElement('b'), { textContent: `${total[id]}${unit(id)}` }));
    const parts = sources.flatMap((s) => {
      const n = s.modifiers.filter((m) => m.stat === id).reduce((sum, m) => sum + m.add, 0);
      return n ? [`${n > 0 ? '+' : '−'} ${s.label} ${Math.abs(n)}`] : [];
    });
    const capped = total[id] !== base[id] + sources.flatMap((s) => s.modifiers).filter((m) => m.stat === id).reduce((sum, m) => sum + m.add, 0);
    const card: Card = {
      title: `${STAT_NAMES[id]} ${total[id]}${unit(id)}`,
      lines: [[`= base ${base[id]}`, ...parts].join(' ') + (capped ? ' (at most 100)' : ''), meaning(id, total[id])],
    };
    hoverableElement(cell, { over: () => show(card), out: () => show(null) });
    root.append(cell);
  }
  return root;
}
