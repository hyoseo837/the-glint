import test from 'node:test';
import assert from 'node:assert/strict';
import { hexBoard, hexDistance, hexNeighbors } from './hex.ts';

test('hexBoard has the requested side lengths', () => {
  for (const [a, b, c] of [[1, 1, 1], [4, 4, 4], [4, 6, 4], [2, 5, 3]] as const) {
    const tiles = hexBoard(a, b, c);
    assert.equal(tiles.length, a * b + b * c + c * a - a - b - c + 1);
    assert.equal(new Set(tiles.map((t) => `${t.q},${t.r}`)).size, tiles.length);
    assert.equal(tiles.filter((t) => t.r === 0).length, a);
    assert.equal(tiles.filter((t) => t.q === 0).length, b);
    assert.equal(tiles.filter((t) => t.q + t.r === c - 1).length, c);
  }
});

test('a regular hexBoard is every tile within n-1 of its center', () => {
  const tiles = hexBoard(4, 4, 4);
  assert.equal(tiles.length, 37);
  assert.ok(tiles.every((t) => hexDistance(t, { q: 3, r: 3 }) <= 3));
});

test('hexDistance', () => {
  assert.equal(hexDistance({ q: 0, r: 0 }, { q: 0, r: 0 }), 0);
  assert.equal(hexDistance({ q: 0, r: 0 }, { q: 2, r: -1 }), 2);
  assert.equal(hexDistance({ q: -2, r: 0 }, { q: 1, r: 1 }), 4);
});

test('hexNeighbors are the 6 tiles at distance 1', () => {
  const h = { q: 1, r: -2 };
  const ns = hexNeighbors(h);
  assert.equal(ns.length, 6);
  assert.ok(ns.every((n) => hexDistance(h, n) === 1));
});
