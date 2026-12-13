import test from "node:test";
import assert from "node:assert/strict";
import { examples } from "../lib/examples.ts";
import { maps, boardsIn } from "../lib/maps.ts";
import { importTactic, exportTactic, loadLibrary, writeLibrary, STORAGE_KEY, MAX_BYTES } from "../lib/storage.ts";

test("every bundled example round-trips with its board geometry and details intact", () => {
  for (const tactic of examples) assert.deepEqual(importTactic(exportTactic(tactic)), tactic);
});

test("the 13 matchmaking maps, both Nuke floors and Foundry keep their IDs in version 1", () => {
  const premier = ["ancient", "anubis", "cache", "dust2", "inferno", "mirage", "nuke", "nuke-lower"];
  const extra = ["cobblestone", "italy", "office", "overpass", "train", "vertigo"];
  assert.deepEqual(boardsIn("Premier"), premier);
  assert.deepEqual(boardsIn("Competitive"), extra);
  for (const map of [...premier, ...extra, "foundry"]) {
    const tactic = { ...examples[0], map };
    const file = exportTactic(tactic);
    assert.equal(JSON.parse(file).version, 1);
    assert.equal(importTactic(file).map, map);
    assert.ok(maps[map].name);
  }
});

test("reject malformed files, oversized files and unsupported schemas", () => {
  assert.throws(() => importTactic("{"), /JSON/);
  assert.throws(() => importTactic(" ".repeat(MAX_BYTES + 1)), /4 MB/);
  assert.throws(() => importTactic('{"version":2}'), /version/);
  assert.throws(() => importTactic('{"version":1,"tactics":[]}'), /one/);
});

test("reject foreign map IDs, corrupt markers, duplicate IDs and invalid paths", () => {
  const valid = examples[0];
  const player = valid.items[0];
  const arrow = { kind: "arrow", team: "CT", id: "arrow", points: [{ x: 1, y: 1 }, { x: 2, y: 2 }] };
  for (const change of [
    { map: "__proto__" }, { name: " " }, { side: "attackers" }, { id: "" },
    { items: [player, player] }, { items: [{ ...player, x: -1 }] },
    { items: [{ ...player, name: null }] }, { items: [{ ...player, number: 0 }] },
    { items: [{ ...player, kind: "unknown" }] }, { items: [{ ...arrow, points: [] }] },
    { items: [{ ...arrow, points: [...arrow.points, { x: 4, y: 4 }] }] },
    { items: [{ ...arrow, points: [{ x: 3, y: 10000 }, arrow.points[0]] }] },
    { items: [{ ...arrow, points: [arrow.points[0], arrow.points[0]] }] },
  ]) assert.throws(() => importTactic(JSON.stringify({ version: 1, tactic: { ...valid, ...change } })));
});

test("reload and delete a saved tactic without clobbering changes from another tab", () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const saved = [{ ...examples[0], id: "local" }];
  writeLibrary(storage, [], saved);
  assert.deepEqual(loadLibrary(storage), saved);
  assert.throws(() => writeLibrary(storage, [], []), /another tab/);
  assert.deepEqual(loadLibrary(storage), saved);
  writeLibrary(storage, saved, []);
  assert.deepEqual(loadLibrary(storage), []);
  data.set(STORAGE_KEY, "damaged");
  assert.throws(() => writeLibrary(storage, [], saved), /damaged/);
  assert.equal(data.get(STORAGE_KEY), "damaged");
});
