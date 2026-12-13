import test from "node:test";
import assert from "node:assert/strict";
import { history, start, translate, marker } from "../lib/board.ts";

test("moving a path against a boundary preserves all relative distances", () => {
  const path = { kind: "route", points: [{ x: 470, y: 30 }, { x: 850, y: 150 }, { x: 870, y: 100 }] };
  assert.deepEqual(translate(path, 300, -90).points, [
    { x: 600, y: 0 }, { x: 980, y: 120 }, { x: 1000, y: 70 },
  ]);
  assert.equal(path.points[0].y, 30);
});

test("players get the lowest available number on their own team", () => {
  const at = { x: 30, y: 50 };
  const t = marker("T", at, []);
  const ct = marker("CT", at, [t]);
  assert.equal(ct.number, 1);
  assert.equal(marker("T", at, [t, ct]).number, 2);
  assert.equal(marker("T", at, [ct]).number, 1);
});

test("undo and redo recover deleted items, new edits drop the redo branch", () => {
  const empty = { items: [] };
  const first = { items: [marker("smoke", { x: 12, y: 25 }, [])] };
  const add = history(start(empty), { type: "edit", tactic: first });
  const deleted = history(add, { type: "edit", tactic: empty });
  const undone = history(deleted, { type: "undo" });
  assert.deepEqual(undone.current, first);
  assert.deepEqual(history(undone, { type: "redo" }).current, empty);
  const rename = history(undone, { type: "edit", tactic: { ...first, name: "Renamed" } });
  assert.deepEqual(history(rename, { type: "redo" }).current, rename.current);
  assert.deepEqual(history(rename, { type: "open", tactic: empty }), start(empty));
});
