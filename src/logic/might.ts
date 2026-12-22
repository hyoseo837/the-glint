// What the Warrior's nodes add to one of the hero's hits, worked out just before it lands.

import { type Battle, type TickEvent, type Unit, afflict, bump, solidBehind } from './battle.ts';
import { hexDistance, hexToward } from './hex.ts';
import { planted } from './guard.ts';
import { perk } from './push.ts';
import type { StatusId } from './statuses.ts';

const RAM = 'shoulder ram';
const SLAM = 'lift slam';

export interface Might {
  /** Each a % more damage. */
  more: number[];
  critDamage: number;
  /** Defense this hit ignores. */
  ignore: number;
  flat: number;
  /** Grudge went into it. */
  grudge: boolean;
}

/** Vulnerable right now. */
const afflicted = (u: Unit) => u.statuses.some((s) => s.id === 'vulnerable');

export function might(battle: Battle, attacker: Unit, victim: Unit, skill: string, melee: boolean, out: TickEvent[]): Might {
  const m: Might = { more: [], critDamage: 0, ignore: 0, flat: 0, grudge: false };
  if (attacker.team !== 'player') return m;
  const is = (id: StatusId) => victim.statuses.some((s) => s.id === id);
  const up = (id: Parameters<typeof perk>[1], times = 1) => perk(attacker, id) && m.more.push(perk(attacker, id) * times);
  const expose = () => afflict(battle, victim, [{ id: 'vulnerable', ticks: 999 }]);
  const held = planted(battle, attacker);
  const grudge = melee ? (attacker.grudge ?? 0) : 0;
  // Read the Body: made Vulnerable just before it lands.
  if (melee && is('floored')) {
    victim.statuses = victim.statuses.filter((s) => s.id !== 'floored');
    expose();
  }
  if (melee) {
    up('meleeUp');
    if (held) up('plantFeet');
    if (battle.units.filter((u) => u.team !== attacker.team && hexDistance(u.pos, attacker.pos) === 1).length >= 2) up('firmLine');
  }
  if (afflicted(victim)) up('collapse');
  if (skill === SLAM && victim.hp * 2 > victim.stats.maxHp) up('crushingBlow');
  if (is('pushed')) {
    up('chasing');
    m.critDamage += perk(attacker, 'breakthrough');
  }
  if (skill === RAM) up('steel');
  // Each further hit on the same enemy this turn: Double Tap, and Bull Charge grows with every one.
  const landed = attacker.turn?.[`hit:${victim.id}`] ?? 0;
  if (landed) up('doubleTap');
  if (landed) up('bull', landed);
  // Momentum of the Charge.
  if (attacker.turn?.charge) up('chargeMomentum', attacker.turn.charge);
  if (perk(attacker, 'raging') && afflicted(victim) && solidBehind(battle, victim, hexToward(attacker.pos, victim.pos))) m.critDamage += perk(attacker, 'raging');
  if (grudge >= 15) m.critDamage += perk(attacker, 'boiling');
  // Grudge: melee hits harder while any is held; Grudge Blow spends it all.
  if (grudge) up('grudge');
  if (skill === 'grudge blow' && attacker.grudge) {
    if (attacker.grudge >= 20 && perk(attacker, 'overwhelm')) expose();
    m.grudge = true;
    m.flat += attacker.grudge;
    delete attacker.grudge;
  }
  if (is('tripped')) m.critDamage += perk(attacker, 'exploit');
  if (is('dazed')) m.critDamage += perk(attacker, 'vitalBlow');
  if (is('rooted')) m.ignore += perk(attacker, 'clinchShred');
  m.flat += perk(attacker, 'boneDefense') * Math.floor(victim.stats.defense / 10);
  return m;
}
