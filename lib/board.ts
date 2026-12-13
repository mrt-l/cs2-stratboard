export const WIDTH = 1000;
export const HEIGHT = 800;
export const MAX_ITEMS = 200;
export const MAX_POINTS = 600;
export const maps = { foundry: { name: "Foundry", description: "An original industrial training map with two sites, a central yard and connecting lanes." } };

export type Side = "T" | "CT";
export type Point = { x: number; y: number };
export type Utility = "smoke" | "flash" | "molotov";
export type Player = Point & { id: string; kind: "player"; team: Side; name: string; number: number };
export type Pin = Point & { id: string; kind: Utility };
export type Line = { id: string; kind: "route" | "arrow"; points: Point[]; team: Side };
export type Item = Player | Pin | Line;
export type Tool = "select" | "pan" | "erase" | Side | Utility | Line["kind"];
export type Tactic = {
  id: string;
  name: string;
  map: keyof typeof maps;
  side: Side;
  description: string;
  items: Item[];
};

export const teamColor = { T: "#ff963f", CT: "#67baff" };
export const utilityNames = { smoke: "Smoke", flash: "Flash", molotov: "Molotov" };
export const uid = () => crypto.randomUUID();

export function itemName(item: Item) {
  if (item.kind === "player") return item.team + " " + item.number + " · " + item.name;
  if ("points" in item) return item.kind === "route" ? "Route" : "Arrow";
  return utilityNames[item.kind];
}

export function marker(tool: Side | Utility, at: Point, items: Item[]): Player | Pin {
  if (tool !== "T" && tool !== "CT") return { id: uid(), kind: tool, ...at };
  const used = new Set(items.flatMap(i => i.kind === "player" && i.team === tool ? [i.number] : []));
  let number = 1;
  while (used.has(number)) number++;
  return { id: uid(), kind: "player", team: tool, number, name: "Player " + number, ...at };
}

export function bound(n: number, min: number, max: number) {
  return Math.max(min, Math.min(n, max));
}

export function inMap(point: Point): Point {
  return { x: bound(Math.round(point.x), 0, WIDTH), y: bound(Math.round(point.y), 0, HEIGHT) };
}

// Clamp the translation once for the whole path, so dragging at an edge preserves its shape.
export function translate(item: Item, dx: number, dy: number): Item {
  const points = "points" in item ? item.points : [item];
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const x = bound(Math.round(dx), -Math.min(...xs), WIDTH - Math.max(...xs));
  const y = bound(Math.round(dy), -Math.min(...ys), HEIGHT - Math.max(...ys));
  const shift = (p: Point) => ({ x: p.x + x, y: p.y + y });
  return "points" in item ? { ...item, points: points.map(shift) } : { ...item, ...shift(item) };
}

export type History = { past: Tactic[]; current: Tactic; future: Tactic[] };
export type Action = { type: "edit" | "open"; tactic: Tactic } | { type: "undo" | "redo" };

export function start(tactic: Tactic): History {
  return { past: [], current: tactic, future: [] };
}

export function history(state: History, action: Action): History {
  const { past, current, future } = state;
  switch (action.type) {
    case "open": return start(action.tactic);
    case "edit":
      if (JSON.stringify(current) === JSON.stringify(action.tactic)) return state;
      return { past: [...past.slice(-79), current], current: action.tactic, future: [] };
    case "undo":
      return past.length ? { past: past.slice(0, -1), current: past.at(-1)!, future: [current, ...future] } : state;
    case "redo":
      return future.length ? { past: [...past, current], current: future[0], future: future.slice(1) } : state;
  }
}
