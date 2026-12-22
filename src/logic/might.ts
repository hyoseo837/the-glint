// What the Warrior's nodes add to one of the hero's hits, worked out just before it lands.

import { type Battle, type TickEvent, type Unit, afflict, bump } from './battle.ts';
import { planted } from './guard.ts';
import { perk } from './push.ts';
import type { StatusId } from './statuses.ts';

const RAM = 'shoulder ram';
const SLAM = 'lift slam';
/** The charge attacks: what Vanguard Breach counts. */
const CHARGES = [SLAM, RAM, 'kick'];

export interface Might {
  /** Each a % more damage. */
  more: number[];
  critDamage: number;
  /** Defense this hit ignores. */
  ignore: number;
  flat: number;
  /** Grudge went into it. */
  grudge: boolean;
  /** A Vanguard Breach: the other enemies next to the hero are pushed after it. */
  breach: boolean;
}

export function might(battle: Battle, attacker: Unit, victim: Unit, skill: string, melee: boolean, out: TickEvent[]): Might {
  const m: Might = { more: [], critDamage: 0, ignore: 0, flat: 0, grudge: false, breach: false };
  if (attacker.team !== 'player') return m;
  const is = (id: StatusId) => victim.statuses.some((s) => s.id === id);
  const up = (id: Parameters<typeof perk>[1], times = 1) => perk(attacker, id) && m.more.push(perk(attacker, id) * times);
  const expose = () => afflict(battle, victim, [{ id: 'vulnerable', ticks: 999 }]);
  const held = planted(battle, attacker);
  const moved = attacker.turn?.moved ?? 0;
  const vanguard = !!perk(attacker, 'vanguard') && CHARGES.includes(skill) && (attacker.turn?.straight ?? 0) >= 2;
  const grudge = melee ? (attacker.grudge ?? 0) : 0;
  // Made Vulnerable just before it lands.
  if (grudge && perk(attacker, 'overwhelm')) expose();
  if (melee && held && perk(attacker, 'plantExpose') && !attacker.turn?.planted) {
    bump(attacker, 'turn', 'planted');
    expose();
  }
  if (melee && is('floored')) {
    victim.statuses = victim.statuses.filter((s) => s.id !== 'floored');
    expose();
    m.critDamage += 50;
  }
  if (skill === RAM && attacker.turn?.ranUp && perk(attacker, 'chargeExposes')) expose();
  if (vanguard) {
    m.breach = true;
    if (victim.block) victim.block = Math.floor(victim.block / 2);
    if (perk(attacker, 'vanguardExpose') && !attacker.turn?.[`breach:${victim.id}`]) {
      bump(attacker, 'turn', `breach:${victim.id}`);
      expose();
    }
  }
  if (melee) {
    if (attacker.stride === victim.id) {
      m.more.push(30);
      delete attacker.stride;
    }
    if (held) up('plantFeet');
    if (held && !attacker.turn?.hits) up('gather');
    if (is('rooted')) up('bearHug');
    if (attacker.tally?.armed) up('firmLine');
  }
  if (skill === SLAM && is('dazed')) up('collapse');
  if (skill === SLAM && attacker.turn?.[`rammed:${victim.id}`]) up('frenzy');
  if (is('pushed')) up('chasing');
  if (skill === RAM && (attacker.used?.[RAM] ?? 0) >= 2) up('doubleRam');
  // Bull Charge: each further Ram on the same enemy this turn.
  if (skill === RAM) up('bull', attacker.turn?.[`rammed:${victim.id}`] ?? 0);
  if (skill === RAM || skill === SLAM) {
    up('chargeMomentum', moved);
    if (attacker.momentum >= 4) m.critDamage += perk(attacker, 'raging');
  }
  if (grudge) {
    m.grudge = true;
    m.flat += Math.floor((grudge * perk(attacker, 'grudge')) / 100);
    if (grudge >= 15) m.critDamage += perk(attacker, 'boiling');
    delete attacker.grudge;
  }
  if (is('tripped')) m.critDamage += perk(attacker, 'exploit');
  if (is('dazed')) m.critDamage += perk(attacker, 'vitalBlow');
  if (melee && perk(attacker, 'linebreak') && is('pushed')) {
    m.critDamage += perk(attacker, 'linebreak');
    m.ignore += victim.stats.defense;
  }
  if (victim.stats.defense === 0) m.critDamage += perk(attacker, 'breakthrough');
  if (held) m.ignore += perk(attacker, 'mountain');
  if (is('rooted')) m.ignore += perk(attacker, 'clinchShred');
  m.flat += perk(attacker, 'boneDefense') * Math.floor(victim.stats.defense / 10);
  return m;
}
