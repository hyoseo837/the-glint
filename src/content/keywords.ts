// Keywords: terms inside node descriptions, written exactly the same way everywhere (D-101). A node whose
// description contains a term is linked to every other node that has it: hovering the term in a pinned card
// lights them all up on the tree. Adding a node with the right words is enough to link it.

export interface Keyword {
  term: string;
  /** One line, shown when the term is hovered. */
  text: string;
}

export const KEYWORDS: Keyword[] = [
  { term: 'Momentum', text: 'The gold bar, up to 6. Hitting and being hit earn it; Shadow Leap spends it.' },
  { term: 'Mana', text: 'The blue bar. Every fight starts full and it refills 1 a turn, whatever you do. Spells spend it.' },
  { term: 'Block', text: 'The silver plate by the HP bar. Soaks damage before HP, after shields. Yours ends with the turn; an enemy\'s lasts through your next tap.' },
  { term: 'Dash', text: 'A move in a straight line, through enemies. Rooted units can still do it.' },
  { term: 'Knockback', text: "Pushes enemies back. 2 or more: Staggered. Into another enemy: both take damage, Staggered and Vulnerable. Into a rock, a Keg or the edge: extra damage and Dazed." },
  { term: 'Staggered', text: "Loses the attack it was about to make. Unflinching attacks aren't lost." },
  { term: 'Dazed', text: "Can't act this turn or next, and is Vulnerable. It can't be Dazed again on its next turn after." },
  { term: 'Vulnerable', text: 'Your next hit on it is a crit, which uses it up. A hit Block or a shield stops completely doesn\'t count.' },
  { term: 'Bleed', text: 'Stacks of damage at the end of the enemy turn, past Block and shields. 3 turns, up to 5.' },
  { term: 'Rooted', text: "Can't Step. Pushes and Dashes still move it." },
  { term: 'Bulwark', text: 'Armed by a turn without a Step, until your next Step.' },
  { term: 'Grudge', text: 'Damage you took or Blocked, waiting for your next melee hit.' },
  { term: 'Chilled', text: "Can't Step on its next turn." },
  { term: 'Evasion Charges', text: 'A big enough hit spends one and does nothing: you move behind the attacker. They come back over turns.' },
  { term: 'Decoy', text: 'A 1-HP double of you. Enemies go for it when it is nearest; it joins your melee attacks.' },
  { term: 'Loot', text: "An enemy's weapon, taken. Throw it with Throw Loot." },
  { term: 'Charges', text: 'Stored uses of a skill. Each use takes one; they come back over turns.' },
  { term: 'Swift', text: 'Using it doesn\'t end your turn: enemies wait until you do something else or press End Turn.' },
  { term: 'Keg', text: 'Anything that hits it sets it off: attacks, arrows, kicks, explosions. Kicked, it slides and explodes where it hits something.' },
  { term: 'Explosion', text: 'Hurts every enemy next to it. A Keg\'s hurts everyone next to it, you too. Sets off Kegs.' },
  { term: 'Punch', text: 'The basic attack everyone starts with: 20 to an enemy next to you.' },
  { term: 'Sharp', text: 'A cutting or piercing attack, like a sword or an arrow. Does nothing by itself; some nodes and enemies react to it.' },
  { term: 'Blunt', text: 'A crushing attack, like a punch, a kick or a club. Does nothing by itself; some nodes and enemies react to it.' },
  { term: 'Internal', text: 'Damage from the inside: blood, nerves, bursts. Does nothing by itself; only the nodes that say so make it pass Defense or Block.' },
  { term: 'Projectile', text: 'An attack that flies to its target. Rocks stop it; a Keg in its way explodes.' },
  { term: 'Max HP', text: 'The most HP you can have.' },
  { term: 'Power', text: 'All your damage grows with it. 10 is normal.' },
  { term: 'Defense', text: 'Less damage from every hit.' },
  { term: 'Lifesteal', text: 'Heal this share of the damage you deal.' },
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Longer terms first, so "Max HP" wins over a shorter term inside it. Whole words only. */
const PATTERN = new RegExp(`\\b(${[...KEYWORDS].sort((a, b) => b.term.length - a.term.length).map((k) => escape(k.term)).join('|')})\\b`, 'g');
const CASELESS = new RegExp(PATTERN.source, 'gi');

/** The keyword terms in a text, each once. */
export const keywordsIn = (text: string): string[] => [...new Set(text.match(PATTERN) ?? [])];

/** A text cut into plain parts and keyword terms, in order. */
export function splitKeywords(text: string): { text: string; keyword?: Keyword }[] {
  return text
    .split(PATTERN)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, keyword: KEYWORDS.find((k) => k.term === part) }));
}

/** Words that look like a keyword but are written differently (e.g. "momentum"): they wouldn't link. */
export const misspelledKeywords = (text: string): string[] => (text.match(CASELESS) ?? []).filter((w) => !KEYWORDS.some((k) => k.term === w));
