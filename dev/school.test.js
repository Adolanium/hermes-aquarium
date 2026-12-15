import { test } from "node:test";
import assert from "node:assert/strict";
import { school } from "./school.js";
function atom(value) {
  const listeners = new Set();
  return {
    get: () => value,
    listen(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    set(v) {
      value = v;
      listeners.forEach((fn) => fn());
    },
  };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
test("active turns follow known owners, handle interruptions and isolate connections", async () => {
  const state = {
    focusedSessionOwner: atom({ profile: "atlas", connectionId: "one" }),
    focusedSessionId: atom("a"),
    busy: atom(true),
    busyBySession: atom({ a: true, unknown: true }),
  };
  let rows;
  const stop = school(
    {
      state,
      profiles: {
        list: async () => ({ profiles: [{ name: "atlas" }, { name: "nova" }] }),
      },
    },
    { owners: new Map() },
    (r) => (rows = r),
  );
  const working = () => rows.filter((r) => r.active).map((r) => r.key);
  await settle();
  assert.deepEqual(working(), ["atlas"]);
  state.focusedSessionId.set("b");
  state.focusedSessionOwner.set({ profile: "nova", connectionId: "one" });
  await settle();
  assert.deepEqual(working(), ["nova", "atlas"]);
  state.busy.set(false);
  await settle();
  assert.deepEqual(working(), ["atlas"]);
  state.focusedSessionOwner.set({ profile: "nova", connectionId: "two" });
  await settle();
  assert.deepEqual(working(), []);
  state.focusedSessionOwner.set({ profile: "nova", connectionId: "one" });
  state.busyBySession.set({ a: false, unknown: true });
  await settle();
  assert.deepEqual(working(), []);
  stop();
  state.busy.set(true);
  await settle();
  assert.deepEqual(working(), []);
});

test("captures a draft owner before Desktop clears its hint", async () => {
  const state = {
    focusedSessionOwner: atom({ profile: "atlas", connectionId: "one" }),
    connectionId: atom("one"),
    profile: atom("atlas"),
    focusedSessionId: atom(null),
    busy: atom(true),
    busyBySession: atom({}),
  };
  let rows;
  const stop = school(
    {
      state,
      profiles: {
        list: async () => ({ profiles: [{ name: "atlas" }, { name: "luna" }] }),
      },
    },
    { owners: new Map() },
    (r) => (rows = r),
  );
  await settle();
  state.focusedSessionId.set("draft-runtime");
  state.focusedSessionOwner.set(null);
  state.busyBySession.set({ "draft-runtime": true });
  await settle();
  state.focusedSessionId.set(null);
  state.focusedSessionOwner.set({ profile: "luna", connectionId: "one" });
  state.busy.set(false);
  await settle();
  assert.deepEqual(
    rows.filter((r) => r.active).map((r) => r.key),
    ["atlas"],
  );
  state.busyBySession.set({});
  await settle();
  assert.ok(rows.every((r) => !r.active));
  stop();
});
test("viewing another reef isolates duplicate names and reports known activity elsewhere", async () => {
  const state = {
    focusedSessionOwner: atom({ profile: "default", connectionId: "one" }),
    busy: atom(true),
    busyBySession: atom({ b: true }),
  };
  const controls = {
    owners: new Map([["b", { profile: "atlas", connectionId: "two" }]]),
  };
  let rows, info;
  const stop = school(
    {
      state,
      profiles: {
        list: async (opts) => {
          assert.equal(opts.connectionId, "two");
          return { profiles: [{ name: "default" }, { name: "atlas" }] };
        },
      },
    },
    controls,
    (r, i) => {
      rows = r;
      info = i;
    },
    "two",
  );
  await settle();
  assert.deepEqual(info.other, [["one", 1]]);
  assert.deepEqual(
    rows.map((r) => [r.key, r.active, r.focus]),
    [
      ["atlas", true, false],
      ["default", false, false],
    ],
  );
  stop();
});
