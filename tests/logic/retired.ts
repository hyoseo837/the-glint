// The prototype's and the placeholder tree's powers: no save carries them any more. Engine tests still use them.
import { ARROW_SHOT } from '../../src/content/archer.ts';
import { ARCANE_BOLT, BRACE, DASH, FIRE_BLAST, SWORD_SLASH, UNLEASH, type Build } from '../../src/content/brawl.ts';

/**
 * The prototype's and the placeholder tree's powers, all off the tree (D-097, D-180). The engine features
 * they use (stun on hit, marks, thorns, mines, turncoats, bursts, Mana, piercing and aimed shots) stay tested.
 */
export const RETIRED_BUILDS: Build[] = [
  { id: 'dash', name: 'Dash', text: '', adds: DASH },
  { id: 'brace', name: 'Brace', text: '', adds: BRACE },
  { id: 'unleash', name: 'Unleash', text: '', adds: UNLEASH },
  { id: 'arcane', name: 'Arcane Bolt', text: '', adds: ARCANE_BOLT },
  { id: 'dash-cut', name: 'Cutting Dash', text: '', skills: { dash: { add: { powerPercent: 100 } } } },
  { id: 'dash-edge', name: 'Sharp Dash', text: '', skills: { dash: { add: { powerPercent: 100 } } } },
  { id: 'dash-reach', name: 'Long Dash', text: '', skills: { dash: { add: { range: 1 } } } },
  { id: 'dash-flow', name: 'Flowing Dash', text: '', triggers: [{ on: 'hit', skills: ['dash'], do: [{ type: 'momentum', amount: 1 }] }] },
  { id: 'bow', name: 'Bow', text: '', weapon: ARROW_SHOT },
  { id: 'bow-range', name: 'Long Shot', text: '', modifies: { tag: 'projectile', reach: 1 } },
  { id: 'bow-aim', name: 'Free Aim', text: '', modifies: { tag: 'projectile', anywhere: true } },
  { id: 'pierce', name: 'Piercing', text: 'Projectile attacks along a straight line go through everyone in it.', modifies: { tag: 'projectile', pierce: true } },
  { id: 'reaper', name: 'Reaper', text: '', triggers: [{ on: 'kill', do: [{ type: 'blast', powerPercent: 200, radius: 1 }] }] },
  { id: 'sword', name: 'Sword', text: '', weapon: SWORD_SLASH },
  { id: 'stun', name: 'Stunning Blow', text: 'Melee attacks daze: no attack this turn or next, and it is Vulnerable.', modifies: { tag: 'melee', statuses: [{ id: 'dazed', ticks: 1 }] } },
  {
    id: 'thorns',
    name: 'Thorns',
    text: 'Whoever hits you takes 20, at any range. Bracing gives 1 Momentum.',
    triggers: [
      { on: 'hurt', do: [{ type: 'strikeBack', powerPercent: 200 }] },
      { on: 'block', skills: ['brace'], do: [{ type: 'momentum', amount: 1 }] },
    ],
  },
  {
    id: 'wind',
    name: 'Wind',
    text: 'Dashing cuts every enemy you pass for 20, and gives 1 Momentum for each.',
    triggers: [{ on: 'hit', skills: ['dash'], do: [{ type: 'momentum', amount: 1 }] }],
    skills: { dash: { add: { powerPercent: 200 } } },
  },
  { id: 'staff', name: 'Fire Staff', text: '', weapon: FIRE_BLAST },
  { id: 'mark', name: 'Arcane Mark', text: 'Spells mark the enemies they hit directly. The next thing that hurts a marked enemy sets it off: 20 to it and everyone next to it.', modifies: { tag: 'spell', statuses: [{ id: 'marked', ticks: 99 }] } },
  { id: 'mines', name: 'Mines', text: 'You drop a mine on every tile you leave (up to 2). An enemy that touches one blows it up: 15 to everyone around.', triggers: [{ on: 'move', do: [{ type: 'mine', powerPercent: 150 }] }] },
  { id: 'engine', name: 'Engine', text: 'Gain 1 Momentum every turn.', triggers: [{ on: 'turn', do: [{ type: 'momentum', amount: 1 }] }] },
  { id: 'breaker', name: 'Breaker', text: 'Kick every other turn. Collisions deal 40.', skills: { kick: { cooldown: 1, effect: { collide: 400 } } } },
];
