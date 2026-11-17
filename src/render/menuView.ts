// A simple centered menu: a title and numbered options (level-up picks, the shop). Reads state only.

import { Container, Text } from 'pixi.js';
import type { Modifier, StatId } from '../logic/stats.ts';

export interface MenuOption {
  label: string;
  /** Greyed out and not tappable when false. */
  enabled: boolean;
  onPick: () => void;
  /** Shown instead of a number, e.g. "Enter" for leaving the shop. */
  key?: string;
}

const STAT_NAMES: Record<StatId, string> = {
  maxHp: 'Max HP',
  power: 'Power',
  defense: 'Defense',
  haste: 'Haste',
  cooldownReduction: 'Cooldown Reduction',
  lifesteal: 'Lifesteal',
  tenacity: 'Tenacity',
  critDamage: 'Crit Damage',
  healingBonus: 'Healing Bonus',
};
const FLAT: StatId[] = ['maxHp', 'power', 'defense'];

/** "+15 Max HP", "+5% Haste". */
export function modifierText(m: Modifier): string {
  return `${m.add >= 0 ? '+' : ''}${m.add}${FLAT.includes(m.stat) ? '' : '%'} ${STAT_NAMES[m.stat]}`;
}

/** Redraws the menu into `root`, centered in a width x height screen. Options are numbered 1, 2, ... */
export function drawMenu(root: Container, width: number, height: number, title: string, options: MenuOption[]): void {
  root.removeChildren().forEach((c) => c.destroy({ children: true }));
  const lineHeight = 34;
  let y = height / 2 - ((options.length + 1) * lineHeight) / 2;
  const heading = new Text({ text: title, style: { fill: 0xffffff, fontSize: 24, fontFamily: 'monospace', fontWeight: 'bold' } });
  heading.anchor.set(0.5, 0);
  heading.position.set(width / 2, y);
  root.addChild(heading);
  y += lineHeight * 1.4;
  options.forEach((o, i) => {
    const t = new Text({
      text: `[ ${o.key ?? i + 1}: ${o.label} ]`,
      style: { fill: o.enabled ? 0xffffff : 0x6b6b7a, fontSize: 18, fontFamily: 'monospace' },
    });
    t.anchor.set(0.5, 0);
    t.position.set(width / 2, y + i * lineHeight);
    if (o.enabled) {
      t.eventMode = 'static';
      t.cursor = 'pointer';
      t.on('pointertap', o.onPick);
    }
    root.addChild(t);
  });
}
