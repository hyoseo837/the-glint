// Equipment as slots (the UI backlog): Head, Body and Trinket, each with the worn item as a card, like the loadout's.

import { GEAR_SLOTS, type GearSlot, type ItemDef } from '../logic/growth.ts';
import { modifierText } from './menu.ts';

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const title = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** An item as a card: its name and what it gives. */
export function itemCard(item: ItemDef): HTMLElement {
  const el = make('div', 'lcard');
  el.append(make('b', '', item.name), make('span', '', item.modifiers.map(modifierText).join(', ')));
  return el;
}

/** The three slots with what's worn; `mark`: the slot an item on offer would go into. */
export function drawGear(equipment: Partial<Record<GearSlot, ItemDef>>, mark?: GearSlot): HTMLElement {
  const root = make('div', 'gear');
  for (const slot of GEAR_SLOTS) {
    const el = make('div', `lslot${slot === mark ? ' marked' : ''}`);
    const item = equipment[slot];
    el.append(make('small', 'label', title(slot)), item ? itemCard(item) : make('small', 'empty', 'empty'));
    root.append(el);
  }
  return root;
}
