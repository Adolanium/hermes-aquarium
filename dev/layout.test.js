import { test } from "node:test";
import assert from "node:assert/strict";
import { capacity, cast, qualityFor, adapt } from "./layout.js";
test("a hundred maximum-size agents cannot expand the canvas or crowd out focus", () => {
  const rows = Array.from({ length: 100 }, (_, id) => ({
    id,
    size: 140,
    active: id < 20,
    focus: id === 95,
    pinned: id === 15,
  }));
  for (const [w, h, n] of [
    [790, 420, 4],
    [320, 260, 2],
    [640, 48, 3],
    [320, 48, 1],
    [1440, 580, 4],
  ]) {
    const selected = cast(rows, capacity(w, h));
    assert.equal(selected.length, n);
    assert.equal(selected[0].id, 95);
    if (n > 1) assert.equal(selected[1].id, 15);
    assert.equal(new Set(selected).size, n);
  }
});
test("the conversation margin has room for at most three fish", () => {
  assert.equal(capacity(116, 268, true), 1);
  assert.equal(capacity(116, 420, true), 2);
  assert.equal(capacity(236, 1400, true), 3);
});
test("surviving fish stay put across activity changes", () => {
  const rows = [0, 1, 2, 3, 4].map((id) => ({
    id,
    focus: id === 0,
    active: id === 4,
  }));
  assert.deepEqual(
    cast(rows, 4, [0, 2, 1, 3]).map((x) => x.id),
    [0, 2, 1, 4],
  );
  assert.deepEqual(
    cast(rows, 4, [0, 2, 1, 4]).map((x) => x.id),
    [0, 2, 1, 4],
  );
});
test("auto downshifts quickly and recovers only after sustained headroom", () => {
  const m = { level: 1, good: 0, slow: 0, fast: 0, total: 0 };
  for (let i = 0; i < 45; i++) adapt(m, 28, 46, 42);
  assert.equal(m.level, 0);
  for (let i = 0; i < 179; i++) adapt(m, 1, 66, 66);
  assert.equal(m.level, 0);
  adapt(m, 1, 66, 66);
  assert.equal(m.level, 1);
  assert.equal(qualityFor("Cinematic", 1, true, true).fps, 15);
  assert.equal(qualityFor("Eco", 2, false, false).ratio, 1);
});
