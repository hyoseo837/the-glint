// The ground's screen: choosing what to test, the fight's buttons, and playing a turn out. Behind ?dev.

import './ground.css';
import { Application } from 'pixi.js';
import { FAST_FIGHTS, GROUND_FIGHTS } from '../../content/ground/fights.ts';
import { FOES } from '../../content/ground/foes.ts';
import { BOUGHS, KNOT, PRESETS, type Spec, type Stage, forksOf, knotted, nodeData, nodesFor } from '../../content/ground/kits.ts';
import { type Hex, hexEquals } from '../../logic/hex.ts';
import { SLOTS, type Slot, skillIn } from '../../logic/ground/skills.ts';
import { type GroundEvent, type State, MAX_MOMENTUM, has, isHidden } from '../../logic/ground/state.ts';
import { BET_TEXT } from '../../logic/ground/bet.ts';
import { goldCap } from '../../logic/ground/coin.ts';
import { inHand, maxKnives } from '../../logic/ground/knives.ts';
import { type Action, act, blocked, canWalk, legal, newFight, preview } from '../../logic/ground/turn.ts';
import { through } from '../../logic/ground/walk.ts';
import { flood, pathTo } from '../../logic/ground/board.ts';
import { type Act, actFight, newAct, restsBefore, wonFight } from '../../logic/ground/act.ts';
import { createView, type Highlight } from '../../render/ground/view.ts';

const CHOICE_KEY = 'glint-ground';
const STRENGTHS = [0.7, 1, 1.5, 2.5];

interface Choice {
  tempo: 'fast' | 'slow';
  /** A preset's index, or null: built from `spec`. */
  preset: number | null;
  spec: Spec;
  fight: number;
  strength: number;
}

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
function button(text: string, onClick: () => void, pressed?: boolean): HTMLButtonElement {
  const b = make('button', '', text);
  if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed));
  b.onclick = onClick;
  return b;
}

function recallChoice(): Choice {
  const fallback: Choice = { tempo: 'fast', preset: 0, spec: { bough: 'push', line: null, stage: 1, swapped: [] }, fight: 0, strength: PRESETS[0]!.strength };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(CHOICE_KEY) ?? '{}') };
  } catch {
    return fallback;
  }
}

let opened: Promise<() => void> | null = null;

/** Opens the ground over the game. */
export async function openGround(): Promise<void> {
  opened ??= build();
  (await opened)();
}

async function build(): Promise<() => void> {
  const root = make('section');
  root.id = 'ground';
  const top = make('div', 'bar');
  const hpBox = make('div', 'meter');
  const hpFill = make('div');
  const hpText = make('span');
  hpBox.append(hpFill, hpText);
  const pips = make('div', 'momentum');
  const info = make('div', 'info');
  info.setAttribute('aria-live', 'polite');
  top.append(hpBox, pips, info);
  const stage = make('div', 'stage');
  const setup = make('div', 'setup');
  const over = make('div', 'over');
  const sheet = make('div', 'sheet');
  sheet.hidden = true;
  stage.append(setup, over, sheet);
  const bottom = make('div', 'bar');
  root.append(top, stage, bottom);
  document.body.append(root);

  const app = new Application();
  await app.init({ resizeTo: stage, background: 0x15151c, antialias: true, autoDensity: true, resolution: window.devicePixelRatio });
  stage.prepend(app.canvas);
  app.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  const view = createView(app.stage, app.ticker);

  const choice = recallChoice();
  let state: State | null = null;
  /** The short act being played; null: a single fight. */
  let shortAct: Act | null = null;
  let armed: Slot | null = null;
  let picked: Hex[] = [];
  /** A walk being drawn, tile by tile (walking through enemies, the way there matters). */
  let route: Hex[] = [];
  /** Coins go out with gold in them. */
  let gold = false;
  let playing = false;
  let hurry = false;
  /** Ends the wait that is running. */
  let wake = () => {};
  let seed = Date.now() >>> 0;
  /** What the info line says when nothing is hovered. */
  let standing = '';

  const say = (text: string) => (info.textContent = text);

  const nameOf = (slot: Slot) => (state && skillIn(state, slot)?.name) ?? '';

  /** The actions the next tap chooses between. */
  let cache: { state: State; key: string; list: Action[] } | null = null;
  const candidates = (): Action[] => {
    const key = `${armed} ${gold}`;
    if (cache?.state !== state || cache.key !== key)
      cache = { state: state!, key, list: legal(state!).filter((a) => (armed ? a.k === 'skill' && a.slot === armed && (armed !== 'line' || (a.gold ?? false) === (gold && goldCap(state!) > 0 && state!.gold > 0)) : a.k === 'walk' || a.k === 'attack')) };
    return cache.list;
  };
  /** Several throws at once: their order doesn't matter. */
  const loose = (a: Action) => a.k === 'skill' && a.ats !== undefined;
  const tapsOf = (a: Action): Hex[] => {
    if (a.k === 'walk') return [a.path.at(-1)!];
    if (a.k === 'attack') return [a.at ?? state!.foes.find((f) => f.id === a.foe)!.pos];
    return a.k === 'skill' ? skillIn(state!, a.slot)!.taps(state!, a) : [];
  };
  const among = (tile: Hex, list: Hex[]) => list.some((t) => hexEquals(t, tile));
  const startsWith = (a: Action, tile: Hex) => {
    const taps = tapsOf(a);
    if (taps.length <= picked.length) return false;
    if (loose(a)) return !among(tile, picked) && among(tile, taps) && picked.every((p) => among(p, taps));
    return picked.every((p, i) => hexEquals(p, taps[i]!)) && hexEquals(taps[picked.length]!, tile);
  };
  const exact = (tile: Hex) => candidates().find((a) => startsWith(a, tile) && tapsOf(a).length === picked.length + 1);
  const longer = (tile: Hex) => candidates().some((a) => startsWith(a, tile) && tapsOf(a).length > picked.length + 1);
  /** The use made of exactly what is picked so far. */
  const chosen = () => candidates().find((a) => loose(a) && tapsOf(a).length === picked.length && picked.every((p) => among(p, tapsOf(a))));

  /** The drawn walk carried on to `tile`, if it can be walked; else the usual way there. */
  function routeTo(tile: Hex): Action | undefined {
    const end = route.at(-1);
    if (end && hexEquals(end, tile)) return { k: 'walk', path: route };
    if (end) {
      const open = flood([end], (t) => !state!.rocks.some((r) => hexEquals(r, t)) && !route.some((r) => hexEquals(r, t)), 9);
      const path = [...route, ...pathTo(open, tile)];
      if (path.length > route.length && canWalk(state!, path)) return { k: 'walk', path };
    }
    return exact(tile);
  }
  const drawing = (tile: Hex) => state !== null && !armed && through(state) && !state.foes.some((f) => hexEquals(f.pos, tile) && exact(tile)?.k === 'attack');

  function describe(tile: Hex): string {
    const foe = state!.foes.find((f) => hexEquals(f.pos, tile) && !isHidden(state!, f));
    return foe ? `${FOES[foe.kind].name}, ${foe.hp}/${foe.maxHp}. ${FOES[foe.kind].note}${foe.intent.t === 'breath' ? ' Catching its breath.' : ''}` : '';
  }

  function hover(tile: Hex | null): void {
    if (!state || playing) return;
    const a = tile && (drawing(tile) ? routeTo(tile) : exact(tile));
    if (!a) {
      view.preview(null);
      say((tile && describe(tile)) || standing);
      return;
    }
    const { after, lost } = preview(state, a);
    const enemiesAt = after.log.findIndex((e) => e.t === 'enemies');
    // What would happen to someone unseen isn't shown.
    const unseen = new Set(state.foes.filter((f) => isHidden(state!, f)).map((f) => f.id));
    const mine = (enemiesAt < 0 ? after.log : after.log.slice(0, enemiesAt)).filter((e) => !('id' in e) || !unseen.has(e.id));
    const paths = new Map<number, Hex[]>();
    const damage = new Map<number, { at: Hex; amount: number; dies: boolean }>();
    for (const e of mine) {
      if (e.t === 'move') paths.set(e.id, [...(paths.get(e.id) ?? []), ...e.path.slice(paths.has(e.id) ? 1 : 0)]);
      if (e.t === 'hurt' && e.id !== 0) damage.set(e.id, { at: e.at, amount: (damage.get(e.id)?.amount ?? 0) + e.amount, dies: false });
      if (e.t === 'die' && damage.has(e.id)) Object.assign(damage.get(e.id)!, { dies: true, at: e.at });
    }
    // The number sits where the enemy ends up.
    for (const [id, d] of damage) d.at = paths.get(id)?.at(-1) ?? d.at;
    view.preview({ paths: [...paths].map(([id, path]) => ({ path, mine: id === 0 })), damage: [...damage.values()], lost });
    const what = a.k === 'walk' ? (through(state) ? 'Walk this way (tap to set it, tap again to go)' : 'Walk') : a.k === 'attack' ? 'Attack' : nameOf((a as { slot: Slot }).slot);
    const then = state.fast && !after.over ? ` ${after.turn === state.turn ? 'Your turn goes on' : 'Ends your turn'}. Momentum ${after.momentum} after.` : '';
    const kills = state.foes.length - after.foes.length;
    say(`${what}:${kills > 0 && state.fast ? ` kills ${kills}.` : ''}${then} You would lose ${lost} HP this turn.${describe(tile) ? ` ${describe(tile)}` : ''}`);
  }

  function tap(tile: Hex): void {
    if (!state) return;
    if (playing) {
      hurry = true;
      wake();
      return;
    }
    if (drawing(tile)) {
      const walking = routeTo(tile);
      if (walking?.k === 'walk') {
        const same = route.length > 0 && hexEquals(route.at(-1)!, tile);
        if (same) return void run(walking);
        route = walking.path;
        render();
        hover(tile);
        return;
      }
      route = [];
    }
    // Tapping a picked target again throws what is picked.
    const done = among(tile, picked) && chosen();
    if (done) return void run(done);
    const a = exact(tile);
    if (a && !longer(tile)) return void run(a);
    if (candidates().some((c) => startsWith(c, tile))) picked.push(tile);
    else if (picked.length || armed) [armed, picked] = [null, []];
    else return;
    render();
    say(!picked.length ? standing : chosen() ? 'Tap another, or a picked one again to go.' : 'Tap the next.');
  }

  function arm(slot: Slot): void {
    if (playing || !state || blocked(state, slot)) return;
    armed = armed === slot ? null : slot;
    [picked, route] = [[], []];
    render();
    say(armed ? `${nameOf(slot)}: ${textOf(slot)} Tap a lit tile.` : standing);
  }

  const textOf = (slot: Slot) => nodeData(skillIn(state!, slot)!.id).text;

  function momentum(s: State | null): void {
    pips.hidden = !s?.fast;
    if (s?.fast) pips.textContent = `Momentum ${'●'.repeat(s.momentum)}${'○'.repeat(MAX_MOMENTUM - s.momentum)}`;
  }

  function meter(hp: number, max: number): void {
    hpFill.style.width = `${(100 * hp) / max}%`;
    hpText.textContent = `${hp} / ${max}`;
  }

  function render(): void {
    if (!state) return;
    view.draw(state, stage.clientWidth, stage.clientHeight, playing);
    if (route.length && !playing) view.route([state.hero.pos, ...route]);
    meter(state.hero.hp, state.hero.maxHp);
    momentum(state);
    const lit = new Map<string, Highlight>();
    if (!playing && !state.over) {
      const marked = (t: Hex) => state!.foes.some((f) => hexEquals(f.pos, t) && !isHidden(state!, f)) || state!.coins.some((c) => hexEquals(c.at, t));
      for (const a of candidates()) {
        const taps = tapsOf(a);
        for (const tile of loose(a) ? taps : [taps[picked.length]]) {
          if (!tile || !startsWith(a, tile)) continue;
          lit.set(`${tile.q},${tile.r}`, { tile, kind: a.k === 'walk' ? 'walk' : loose(a) && !marked(tile) ? 'faint' : 'target' });
        }
      }
      for (const tile of picked) lit.set(`${tile.q},${tile.r}`, { tile, kind: 'picked' });
    }
    view.targets([...lit.values()], hover, tap);
    bottom.replaceChildren(
      ...SLOTS.filter((slot) => skillIn(state!, slot)).map((slot, i) => {
        const why = blocked(state!, slot);
        const skill = skillIn(state!, slot)!;
        const b = button(`${i + 1}. ${skill.name}`, () => arm(slot), armed === slot);
        b.append(make('small', '', why ?? (state!.fast ? (skill.cost ? `${skill.cost} Momentum` : 'free') : skill.swift ? 'Swift' : 'ready')));
        b.setAttribute('aria-disabled', String(why !== null));
        b.onpointerenter = () => say(`${skill.name}: ${textOf(slot)}`);
        b.onpointerleave = () => say(standing);
        return b;
      }),
      button('End Turn', () => !playing && !state!.over && void run({ k: 'end' })),
      ...(goldCap(state) > 0
        ? [
            button(`Gold ${gold ? 'on' : 'off'}: ${state.gold}`, () => {
              gold = !gold;
              picked = [];
              render();
            }, gold),
          ]
        : []),
      ...(state.bet && !state.bet.taken ? [button('Take the bet', () => !playing && void run({ k: 'bet' }))] : []),
      nodesButton(),
      Object.assign(make('div'), { style: 'flex:1' }),
      button('Back', showSetup),
    );
    over.hidden = !state.over;
    if (state.over) {
      const won = state.over === 'won';
      const last = shortAct && shortAct.index === shortAct.fights.length - 1;
      const said = !won ? (shortAct ? `You died in fight ${shortAct.index + 1} of ${shortAct.fights.length}` : 'You died') : last ? `The act is yours, ${state.hero.hp} HP left` : `Won on turn ${state.turn}, ${state.hero.hp} HP left`;
      const next = won && shortAct && !last ? wonFight(shortAct, state) : null;
      over.replaceChildren(
        make('b', '', said),
        next
          ? button(`Next: ${next.fights[next.index]!.name}${restsBefore(next) ? ' (rest 30%)' : ''}`, () => {
              shortAct = next;
              start();
            })
          : button('Again', () => {
              if (shortAct) shortAct = newAct(seed++);
              start();
            }),
        button('Back', showSetup),
      );
    }
  }

  /** Hover: everything this character has. */
  function nodesButton(): HTMLButtonElement {
    const b = button('Nodes', () => (sheet.hidden = !sheet.hidden));
    sheet.replaceChildren(...state!.hero.nodes.map((n) => make('p', '', `${nodeData(n).name}: ${nodeData(n).text}`)));
    return b;
  }

  const idle = () => {
    const extras = state && [maxKnives(state) ? ` Knives in hand: ${inHand(state)}/${maxKnives(state)}.` : '', has(state, 'moon') ? ` Catches in a row: ${state.streak}.` : '',
      state.foes.some((f) => f.kind === 'pickpocket') || goldCap(state) ? ` Gold: ${state.gold}.` : '',
      state.bet ? ` King: “${BET_TEXT[state.bet.kind]}”${state.bet.taken ? ' (taken)' : ' Win: he takes 30. Lose: he heals 30.'}` : '',
    ].join('');
    standing = state ? `${shortAct ? `Fight ${shortAct.index + 1} of ${shortAct.fights.length}: ${shortAct.fights[shortAct.index]!.name}. ` : ''}Turn ${state.turn}. ${state.fast ? 'Step 1 tile or act' : 'Walk or act'}. If you end the turn now: ${state.over ? 0 : preview(state, { k: 'end' }).lost} HP lost.${extras}` : '';
    say(standing);
  };

  const sleep = (ms: number) =>
    new Promise<void>((done) => {
      wake = done;
      setTimeout(done, ms);
    });

  /**
   * The Fast tempo's own part as one movement: the rush, then the hit and every slide together.
   * Returns the steps, each with how long to watch it.
   */
  function together(events: GroundEvent[], play: (e: GroundEvent) => number): (() => number)[] {
    const rush = events[0]?.t === 'move' && events[0].id === 0 ? events[0] : null;
    const rest = events.slice(rush ? 1 : 0);
    // One slide each: a bounce's legs joined.
    const slides = new Map<number, Hex[]>();
    for (const e of rest) if (e.t === 'move') slides.set(e.id, [...(slides.get(e.id) ?? []), ...e.path.slice(slides.has(e.id) ? 1 : 0)]);
    const all = (list: GroundEvent[]) => Math.max(0, ...list.map(play));
    return [
      ...(rush ? [() => play(rush)] : []),
      () => all([...rest.filter((e) => e.t !== 'move' && e.t !== 'die'), ...[...slides].map(([id, path]): GroundEvent => ({ t: 'move', id, path }))]),
      () => all(rest.filter((e) => e.t === 'die')),
    ];
  }

  async function run(a: Action): Promise<void> {
    const before = state!;
    const after = act(before, a);
    [armed, picked, route, playing, hurry] = [null, [], [], true, false];
    sheet.hidden = true;
    render();
    view.clearPopups();
    say(after.log.some((e) => e.t === 'enemies') ? 'Enemies…' : '');
    const hp = new Map([[0, before.hero.hp], ...before.foes.map((f) => [f.id, f.hp] as [number, number])]);
    const log = after.log as GroundEvent[];
    const play = (e: GroundEvent) => {
      const ms = view.event(e, hp, before, after);
      if (e.t === 'hurt' && e.id === 0) meter(hp.get(0)!, before.hero.maxHp);
      return ms;
    };
    const cut = log.findIndex((e) => e.t === 'enemies');
    const mine = before.fast ? together(cut < 0 ? log : log.slice(0, cut), play) : [];
    const theirs = before.fast ? (cut < 0 ? [] : log.slice(cut)) : log;
    for (const next of [...mine, ...theirs.map((e) => () => play(e))]) {
      const ms = next();
      if (!hurry && ms) await sleep(ms);
      if (state !== before) return; // left while it played
    }
    state = after;
    playing = false;
    render();
    idle();
  }

  const isFast = () => choice.tempo === 'fast';
  /** Fast only has the presets and its own fights; what Slow had picked stays remembered. */
  const preset = () => (isFast() ? (choice.preset ?? 0) : choice.preset);
  const fight = () => {
    const picked = GROUND_FIGHTS[choice.fight];
    if (isFast()) return picked && FAST_FIGHTS.includes(picked) ? picked : FAST_FIGHTS[0]!;
    return picked && picked.floors !== 'fast' ? picked : GROUND_FIGHTS[0]!;
  };
  const kit = () => {
    const p = preset();
    return p === null ? nodesFor(choice.spec) : PRESETS[p]![isFast() ? 'fast' : 'nodes'];
  };

  function start(): void {
    const main = preset() === null ? choice.spec.bough : 'push';
    state = shortAct ? actFight(shortAct, kit(), choice.strength, main) : newFight(fight(), kit(), choice.strength, seed++, main, isFast());
    [armed, picked, route, playing] = [null, [], [], false];
    sheet.hidden = true;
    setup.hidden = true;
    bottom.hidden = false;
    view.reset();
    view.clearPopups();
    render();
    idle();
  }

  function showSetup(): void {
    state = null;
    sheet.hidden = true;
    playing = false;
    setup.hidden = false;
    over.hidden = true;
    bottom.hidden = true;
    say('The ground: walk or act, and enemies with a rhythm.');
    momentum(null);
    hpBox.style.visibility = 'hidden';
    drawSetup();
  }

  function pickChoice(patch: Partial<Choice>): void {
    Object.assign(choice, patch);
    try {
      localStorage.setItem(CHOICE_KEY, JSON.stringify(choice));
    } catch {
      // Storage blocked: the choice just isn't remembered.
    }
    drawSetup();
  }

  function drawSetup(): void {
    const page = make('div');
    const group = (title: string, buttons: HTMLButtonElement[]) => {
      const row = make('div', 'row');
      row.append(...buttons);
      page.append(make('p', '', title), row);
    };
    group('Tempo', (['fast', 'slow'] as const).map((t) => button(t === 'fast' ? 'Fast' : 'Slow', () => pickChoice({ tempo: t }), choice.tempo === t)));
    group('Character', [
      ...PRESETS.map((p, i) => button(`${p.name} · strength ${p.strength}`, () => pickChoice({ preset: i, strength: p.strength }), preset() === i)),
      ...(isFast() ? [] : [button('Build your own', () => pickChoice({ preset: null }), choice.preset === null)]),
    ]);
    if (preset() === null) {
      const spec = choice.spec;
      const build = (patch: Partial<Spec>) => pickChoice({ spec: { ...spec, ...patch } });
      const bough = BOUGHS.find((b) => b.id === spec.bough)!;
      group('Bough', BOUGHS.map((b) => button(b.name, () => build({ bough: b.id, line: null, swapped: [], second: null }), b.id === spec.bough)));
      group('Build', [
        button('The bough only', () => build({ line: null }), spec.line === null),
        ...bough.halves.flatMap((h) => h.lines.map((l) => button(l.name, () => build({ line: l.id }), spec.line === l.id))),
      ]);
      group('Grown to', ([1, 2, 3] as Stage[]).map((n) => button(spec.line ? `Build ${'I'.repeat(n)}` : `Stage ${n}`, () => build({ stage: n }), spec.stage === n)));
      const second = spec.second ?? null;
      group('Second bough', [
        button('None', () => build({ second: null }), !second),
        ...BOUGHS.filter((b) => b.id !== spec.bough).map((b) => button(b.name, () => build({ second: { bough: b.id, stage: second?.stage ?? 1 } }), second?.bough === b.id)),
      ]);
      if (second) group('Second grown to', ([1, 2, 3] as Stage[]).map((n) => button(`Stage ${n}`, () => build({ second: { ...second, stage: n } }), second.stage === n)));
      if (knotted(spec)) page.append(make('p', '', `Knot: ${KNOT.name}`));
      for (const [a, b] of forksOf(spec)) {
        const other = spec.swapped.includes(b.id);
        group('Fork', [
          button(a.name, () => build({ swapped: spec.swapped.filter((x) => x !== b.id) }), !other),
          button(b.name, () => build({ swapped: [...spec.swapped.filter((x) => x !== b.id), b.id] }), other),
        ]);
      }
    } else page.append(make('p', '', ''));
    const pickFight = (f: (typeof GROUND_FIGHTS)[number]) => button(f.name, () => pickChoice({ fight: GROUND_FIGHTS.indexOf(f) }), fight() === f);
    if (isFast()) group('Fights', FAST_FIGHTS.map(pickFight));
    else for (const [floors, title] of [['1-3', 'Floors 1-3'], ['3-6', 'Floors 3-6'], ['6-9', 'Floors 6-9'], ['elite', 'Elites'], ['boss', 'Bosses']] as const)
      group(title, GROUND_FIGHTS.filter((f) => f.floors === floors).map(pickFight));
    group('Enemy strength', STRENGTHS.map((n) => button(String(n), () => pickChoice({ strength: n }), choice.strength === n)));
    const go = (a: Act | null) => {
      shortAct = a;
      hpBox.style.visibility = '';
      start();
    };
    group('', [button('Start', () => go(null)), ...(isFast() ? [] : [button('Short act: six fights', () => go(newAct(seed++)))]), button('Close', () => (root.hidden = true))]);
    page.append(...kit().map((n) => make('p', 'node', `${nodeData(n).name}: ${nodeData(n).text}`)));
    setup.replaceChildren(page);
  }

  app.renderer.on('resize', () => state && !playing && render());
  window.addEventListener('keydown', (e) => {
    if (root.hidden || !state) return;
    const slot = SLOTS.filter((s) => skillIn(state!, s))[Number(e.key) - 1];
    if (slot) arm(slot);
    if (e.key === 'Escape' && (armed || route.length)) {
      [armed, picked, route] = [null, [], []];
      render();
      say(standing);
    }
  });

  return () => {
    root.hidden = false;
    showSetup();
  };
}
