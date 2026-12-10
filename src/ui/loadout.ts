// The lobby's loadout, shown like policy cards (D-127): slots on top, owned skills as cards below.
// Drag a card into a slot or back home; on touch, tap a card, then a slot. The rules are placeCard's.

import type { Loadout } from '../content/brawl.ts';

export interface LoadoutCard {
  id: string;
  name: string;
  /** "Attack", "Skill", or "Attack or skill" for a weapon. */
  kind: string;
  /** One short line on the card; `full` on hover. */
  text: string;
  full: string;
}

export interface LoadoutView {
  cards: LoadoutCard[];
  state: Loadout;
  slots: number;
  /** During a run it's only shown. */
  locked: boolean;
  /** Where a card would go, or null if it doesn't fit there. */
  fits: (id: string, to: 'attack' | 'home' | number) => Loadout | null;
  onChange: (s: Loadout) => void;
}

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

export function drawLoadout(v: LoadoutView): HTMLElement {
  const root = make('div', 'loadout');
  const byId = new Map(v.cards.map((c) => [c.id, c]));
  const targets: { el: HTMLElement; to: 'attack' | 'home' | number }[] = [];
  let held: string | null = null;

  const card = (c: LoadoutCard) => {
    const el = make('div', 'lcard');
    el.title = c.full;
    el.append(make('b', '', c.name), make('small', '', c.kind), make('span', '', c.text));
    if (v.locked) return el;
    el.draggable = true;
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer!.setData('text/plain', c.id);
      e.dataTransfer!.effectAllowed = 'move';
      hold(c.id);
    });
    el.addEventListener('dragend', () => hold(null));
    // A tap picks the card up (touch's way to move it); a second tap puts it down.
    el.addEventListener('click', (e) => {
      // Holding another card: a tap on a slotted card is a tap on its slot (a swap).
      if (held && held !== c.id && el.closest('.lslot')) return;
      e.stopPropagation();
      hold(held === c.id ? null : c.id);
    });
    el.dataset.id = c.id;
    return el;
  };

  /** Lights the places the held card fits, and dims the rest. */
  function hold(id: string | null): void {
    held = id;
    root.classList.toggle('holding', !!id);
    for (const c of root.querySelectorAll<HTMLElement>('.lcard')) c.classList.toggle('held', c.dataset.id === id);
    for (const t of targets) {
      const ok = !!id && !!v.fits(id, t.to);
      t.el.classList.toggle('ok', ok);
      t.el.classList.toggle('no', !!id && !ok);
    }
  }

  const target = (el: HTMLElement, to: 'attack' | 'home' | number) => {
    targets.push({ el, to });
    if (v.locked) return;
    const put = (id: string) => {
      const next = v.fits(id, to);
      if (next) v.onChange(next);
      else hold(null);
    };
    el.addEventListener('dragover', (e) => {
      if (held && v.fits(held, to)) e.preventDefault();
    });
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      put(e.dataTransfer!.getData('text/plain'));
    });
    el.addEventListener('click', () => held && put(held));
  };

  const slots = make('div', 'lslots');
  const slot = (label: string, id: string | null | undefined, to: 'attack' | number) => {
    const el = make('div', `lslot${to === 'attack' ? ' attack' : ''}`);
    el.append(make('small', 'label', label));
    const c = id && byId.get(id);
    if (c) el.append(card(c));
    target(el, to);
    slots.append(el);
  };
  slot('Attack · free', v.state.attack ?? 'punch', 'attack');
  for (let i = 0; i < v.slots; i++) slot(`Skill ${i + 1}`, v.state.loadout[i], i);

  const inSlots = new Set([v.state.attack ?? 'punch', ...v.state.loadout]);
  const pool = make('div', 'lpool');
  pool.append(make('small', 'label', v.locked ? "Left at home. The loadout can't change during a run." : 'Left at home: drag a card into a slot, or tap it, then a slot.'));
  for (const c of v.cards) if (!inSlots.has(c.id)) pool.append(card(c));
  target(pool, 'home');
  root.append(slots, pool);
  return root;
}
