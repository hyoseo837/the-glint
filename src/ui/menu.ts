// The screens over the board: the lobby (runs, the tree, practice, how to play), level-ups and the shop.

import { type LoadoutView, drawLoadout } from './loadout.ts';
import { BUILDS, FIGHTS, type Fight } from '../content/brawl.ts';
import { DEV_BUILDS, DEV_PAIRS } from '../content/tree.ts';
import type { Modifier, StatId, Stats } from '../logic/stats.ts';

export interface MenuState {
  /** Never played: just offer the first fight. */
  newcomer: boolean;
  /** How the last fight or run ended, if it just did. */
  result: string | null;
  /** A run in progress: what to call it. */
  run: string | null;
  /** A practice fight in progress. */
  practice: string | null;
  /** The character, e.g. "Character 1 · 4 points". */
  character: string;
  /** The learning aid: HP costs on every tile. */
  numbers: boolean;
  onNumbers: () => void;
  onTree: () => void;
  onStartRun: () => void;
  onPractice: (fight: Fight) => void;
  onBack: () => void;
  onAbandon: () => void;
  onSkipIntro: () => void;
  /** What the character brings into a run (D-124): its free attack and its skills. Null: nothing to choose. */
  loadout: { view: LoadoutView; note: string } | null;
  /** The depth picked in the lobby, or the run's (D-144), its rules, earlier depths' included, and what it pays. */
  depth: { n: number; rules: string[]; pays: string };
  /** The lobby's depth buttons, one per depth: their small text, and whether they're locked. */
  depths: { note: string; locked: boolean }[];
  onDepth: (n: number) => void;
  /** Test tools, behind ?dev in the address. */
  dev: { onSkipAct: (() => void) | null; onDepths: () => void; onReset: () => void; onPoints: () => void; onBuild: ((name: string) => void) | null; onStress: () => void } | null;
}

export interface Option {
  name: string;
  note: string;
  disabled?: boolean;
  onClick: () => void;
}

export const STAT_NAMES: Record<StatId, string> = {
  maxHp: 'Max HP',
  power: 'Power',
  defense: 'Defense',
  cooldownReduction: 'Cooldown Reduction',
  lifesteal: 'Lifesteal',
  tenacity: 'Tenacity',
  critDamage: 'Crit Damage',
  healingBonus: 'Healing Bonus',
  maxMana: 'Max Mana',
  backAttack: 'Back Attack',
  damageTaken: 'Damage Taken',
};
export const FLAT: StatId[] = ['maxHp', 'power', 'defense', 'maxMana'];
/** What a bonus does in the fights, in plain words. */
const STAT_NOTES: Partial<Record<StatId, string>> = {
  maxHp: 'and heals as much',
  power: 'all your damage grows with it: 10 is normal',
  defense: 'less damage from every hit',
  lifesteal: 'heal this share of the damage you deal',
  maxMana: 'every fight starts full; refills 1 a turn',
};

/** "+15 Max HP", "+8% Lifesteal". */
export function modifierText(m: Modifier): string {
  return `${m.add >= 0 ? '+' : ''}${m.add}${FLAT.includes(m.stat) ? '' : '%'} ${STAT_NAMES[m.stat]}`;
}
export const modifierNote = (m: Modifier) => STAT_NOTES[m.stat] ?? '';

/** What changes between two stat sets, e.g. "Defense 20 → 30, Max HP 110 → 100". */
export function compareText(before: Stats, after: Stats): string {
  const pct = (id: StatId, n: number) => `${n}${FLAT.includes(id) ? '' : '%'}`;
  const changed = (Object.keys(STAT_NAMES) as StatId[]).filter((id) => before[id] !== after[id]);
  return changed.map((id) => `${STAT_NAMES[id]} ${pct(id, before[id])} → ${pct(id, after[id])}`).join(', ') || 'no change';
}

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') => Object.assign(document.createElement(tag), { textContent: text, className });

function button(o: Option & { pressed?: boolean; className?: string }): HTMLButtonElement {
  const b = make('button', o.name, o.className);
  if (o.note) b.append(make('small', o.note));
  if (o.pressed !== undefined) b.setAttribute('aria-pressed', String(o.pressed));
  b.disabled = o.disabled ?? false;
  b.onclick = o.onClick;
  return b;
}

function row(options: (Option & { pressed?: boolean })[]): HTMLElement {
  const div = make('div', '', 'row');
  div.append(...options.map(button));
  return div;
}

/** A title, some lines and a choice: a level-up, the shop. */
/** A choice screen; `shown`: something to see above the options (e.g. the gear slots). */
export function drawChoice(root: HTMLElement, title: string, lines: string[], options: Option[], leave?: Option, shown?: HTMLElement): void {
  const page = make('div');
  page.append(make('h2', title), ...lines.map((l) => make('p', l)), ...(shown ? [shown] : []), row(options));
  if (leave) page.append(button({ ...leave, className: 'big' }));
  root.replaceChildren(page);
}

export function drawMenu(root: HTMLElement, s: MenuState): void {
  const page = make('div');
  const fold = (title: string, open: boolean) => {
    const d = make('details');
    d.open = open;
    d.append(make('summary', title));
    page.append(d);
    return d;
  };

  if (s.newcomer) {
    page.append(
      make('h2', 'You against a crowd. One tap is one turn.'),
      button({ name: 'Start the first fight', note: '', className: 'big', onClick: () => s.onPractice(FIGHTS.find((f) => f.first)!) }),
      button({ name: 'Skip', note: '', className: 'plain', onClick: s.onSkipIntro }),
    );
    root.replaceChildren(page);
    return;
  }

  const rules = make('ul');
  rules.append(...s.depth.rules.map((r) => make('li', r)));

  if (s.result) page.append(make('h2', s.result));
  page.append(make('p', s.character));
  if (s.run) {
    page.append(
      button({ name: 'Continue the run', note: s.run, className: 'big', onClick: s.onBack }),
      row([{ name: 'Tree', note: "look only: it can't change until the run is over", onClick: s.onTree }]),
      button({ name: 'Abandon the run', note: '', className: 'plain', onClick: s.onAbandon }),
    );
    if (s.loadout) fold(`Loadout: ${s.loadout.note}`, false).append(drawLoadout(s.loadout.view));
    fold(`Depth ${s.depth.n} rules`, false).append(rules);
  } else {
    if (s.practice) page.append(button({ name: `Back to ${s.practice}`, note: '', className: 'big', onClick: s.onBack }));
    page.append(
      Object.assign(row(s.depths.map((d, i) => ({ name: `Depth ${i + 1}`, note: d.note, disabled: d.locked, pressed: s.depth.n === i + 1, onClick: () => s.onDepth(i + 1) }))), { className: 'row depths' }),
      rules,
      make('p', s.depth.pays),
      button({ name: 'Start a run', note: 'three acts: fights, elites, shops and rests, each ending in a boss', className: 'big', onClick: s.onStartRun }),
      row([{ name: 'Tree', note: 'spend points on nodes: your character', onClick: s.onTree }]),
    );
    if (s.loadout) {
      const bring = fold(`Loadout: ${s.loadout.note}`, true);
      bring.append(make('p', 'What you bring, in runs and in practice. Passive nodes are always on.'), drawLoadout(s.loadout.view));
    }
    const practice = fold('Practice', false);
    practice.append(make('p', 'Single fights, outside a run, with your tree.'));
    practice.append(row(FIGHTS.filter((f) => !f.tier).map((f) => ({ name: f.name, note: f.note, onClick: () => s.onPractice(f) }))));
  }
  page.append(
    row([{ name: 'Learning aid: HP costs', note: s.numbers ? 'on: every tile shows the HP a tap costs you' : 'off: work out what you take yourself', pressed: s.numbers, onClick: s.onNumbers }]),
  );
  const how = fold('How to play', false);
  for (const text of [
    'Before a run, choose your loadout: the skills you bring (4 at most) and your attack. Upgrades of a skill left at home do nothing until you bring it.',
    'Your character is a tree. Every run pays meta points: one per room you fight in, win or lose, even the one you fall in. Spend them on nodes next to ones you have: some are free. Picks are permanent once a run starts with them; until then you can take them back.',
    'A run: three acts, each a map to climb to its boss. A beaten boss pays like an elite, and the next act starts with you healed to full; the third wins the run. HP carries over between rooms; rests heal, shops sell potions and equipment, elites drop equipment, elites are tougher. Winning fights earns XP and gold; elites give the most. Every level-up is an augment: a boon for the engine of your run (slots, healing, gold, resources) until it ends. The bar on the map shows how close the next one is.',
    'One tap is one turn: you act, then every enemy does. Nothing moves until you tap.',
    'Tap a blue tile to step, or an enemy in reach to hit it with your attack. For a skill, press its square on the left (or keys 1-4), then tap a lit tile. Esc or the square again cancels.',
    'Badges over enemies show what they are about to do, and how much it hurts. Red tiles get hit this turn, outlined ones next turn.',
    'Hover an enemy (or tap and hold it) to see only its attack, with its damage on each tile.',
    'Hover a tile (or tap and hold it) to see what that tap would do: white on an enemy\'s HP bar is what it would lose.',
    'Want the HP each tap costs you on every tile? Turn on the learning aid above.',
    'Kick (from the tree) pushes one enemy 2 tiles: into a rock, a keg or another enemy, it hurts more. Once your tree uses Momentum, attacking and getting hit earn it.',
    'Anything that hits a keg sets it off, arrows and enemies too, and it hurts everyone next to it, you included. Rocks are the cover. Orange outlines show a blast coming. Kick a keg to slide it into enemies.',
    'Hover over an enemy or a button, or tap and hold it, to find out more. A tap while a turn plays skips to its end.',
  ]) {
    how.append(make('p', text));
  }
  if (s.dev) {
    const dev = fold('Test tools', false);
    dev.append(row([
      { name: 'Skip to the next act', note: 'during a run, before its last act', disabled: !s.dev.onSkipAct, onClick: () => s.dev!.onSkipAct?.() },
      { name: 'Open all depths', note: 'every depth can be picked', onClick: s.dev.onDepths },
      { name: 'Reset the character', note: 'a fresh tree with 20 points', onClick: s.dev.onReset },
      { name: '+20 points', note: 'for the current character, keeping its tree', onClick: s.dev.onPoints },
      ...DEV_BUILDS.map((b) => ({ name: `Build: ${BUILDS.find((x) => x.id === b.capstone)!.name}`, note: 'replaces the tree with this finished build and its loadout; not during a run', disabled: !s.dev!.onBuild, onClick: () => s.dev!.onBuild?.(b.capstone) })),
      ...DEV_PAIRS.map((p) => ({ name: `Pair: ${p.name}`, note: p.of.map((id) => BUILDS.find((x) => x.id === id)!.name).join(' + '), disabled: !s.dev!.onBuild, onClick: () => s.dev!.onBuild?.(p.name) })),
      { name: 'Thousand-node tree', note: 'a made-up tree for the scale check; picks there are not saved', onClick: s.dev.onStress },
    ]));
  }
  root.replaceChildren(page);
}
