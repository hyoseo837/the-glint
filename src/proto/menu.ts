// The prototype's menu: fights, powers, how to play.

import { BUILDS, type Build, FIGHTS, type Fight, MAX_BUILDS, powerText } from '../content/brawl.ts';

export interface MenuState {
  /** Never played: just offer the first fight. */
  newcomer: boolean;
  /** Has won something: show the powers right away. */
  hasWon: boolean;
  /** How the last fight ended, if it just did. */
  result: string | null;
  /** The fight in progress, if any. */
  current: string | null;
  picked: Build[];
  onPick: (builds: Build[]) => void;
  onFight: (fight: Fight) => void;
  onBack: () => void;
  onSkipIntro: () => void;
}

/** Why a power can't be picked now, or null. */
function blocked(b: Build, picked: Build[]): string | null {
  if (picked.includes(b)) return null;
  if (b.weapon && picked.some((p) => p.noAttack)) return "Can't combine with Mines";
  if (b.noAttack && picked.some((p) => p.weapon)) return "Can't combine with weapons";
  return picked.length >= MAX_BUILDS ? powerText(b, picked) : null;
}

export function drawMenu(root: HTMLElement, s: MenuState): void {
  const page = document.createElement('div');
  const heading = (text: string, parent: HTMLElement = page) => {
    const h = document.createElement('h2');
    h.textContent = text;
    parent.append(h);
  };
  const button = (name: string, note: string, onClick: () => void, o: { pressed?: boolean; disabled?: boolean; className?: string } = {}) => {
    const b = document.createElement('button');
    b.textContent = name;
    if (note) b.insertAdjacentElement('beforeend', Object.assign(document.createElement('small'), { textContent: note }));
    if (o.pressed !== undefined) b.setAttribute('aria-pressed', String(o.pressed));
    if (o.className) b.className = o.className;
    b.disabled = o.disabled ?? false;
    b.onclick = onClick;
    return b;
  };
  const row = (buttons: HTMLElement[], parent: HTMLElement = page) => {
    const div = document.createElement('div');
    div.className = 'row';
    div.append(...buttons);
    parent.append(div);
  };
  const fold = (title: string, open: boolean) => {
    const d = document.createElement('details');
    d.open = open;
    d.append(Object.assign(document.createElement('summary'), { textContent: title }));
    page.append(d);
    return d;
  };

  if (s.newcomer) {
    heading('You against a crowd. One tap is one turn.');
    page.append(button('Start the first fight', '', () => s.onFight(FIGHTS.find((f) => f.first)!), { className: 'big' }), button('Skip', '', s.onSkipIntro, { className: 'plain' }));
    root.replaceChildren(page);
    return;
  }

  if (s.result) heading(s.result);
  if (s.current) page.append(button(`Back to ${s.current}`, '', s.onBack, { className: 'big' }));
  heading('Start a fight');
  row(FIGHTS.map((f) => button(f.name, f.note, () => s.onFight(f))));

  const powers = fold(`Powers (${s.picked.length}/${MAX_BUILDS})`, root.querySelector('details')?.open ?? (s.hasWon || s.picked.length > 0));
  powers.append(Object.assign(document.createElement('p'), { textContent: 'Everyone has Punch, the basic attack, and Kick, which knocks enemies back.' }));
  for (const direction of new Set(BUILDS.map((b) => b.direction))) {
    const h = document.createElement('h3');
    h.textContent = direction;
    powers.append(h);
    row(
      BUILDS.filter((b) => b.direction === direction).map((b) => {
        const on = s.picked.includes(b);
        const why = blocked(b, s.picked);
        return button(b.name, why ?? powerText(b, s.picked), () => s.onPick(on ? s.picked.filter((p) => p !== b) : [...s.picked, b]), { pressed: on, disabled: why !== null });
      }),
      powers,
    );
  }
  const how = fold('How to play', false);
  for (const text of [
    'One tap is one turn: you act, then every enemy does. Nothing moves until you tap.',
    'Blue tiles: step. Green: dash, for 2 Momentum. Orange: attack. Yourself: brace.',
    'With several weapons, pick the attack at the bottom left (or press its number). Out of its reach, another one is used if it can be.',
    'Badges over enemies show what they are about to do. Red tiles get hit this turn.',
    'On a tile, red is the HP a tap costs you, yellow is what you get.',
    'Attacking and getting hit earn Momentum. Kills heal 3.',
    'Hover over an enemy or a button, or tap and hold it, to find out more.',
  ]) {
    how.append(Object.assign(document.createElement('p'), { textContent: text }));
  }
  root.replaceChildren(page);
}
