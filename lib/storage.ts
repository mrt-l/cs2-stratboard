import { HEIGHT, WIDTH, MAX_ITEMS, MAX_POINTS, maps, type Tactic, type Point, type Item } from "./board.ts";

export const STORAGE_KEY = "cs2-stratboard.library";
export const MAX_BYTES = 4 * 1024 * 1024;
const VERSION = 1;

type RecordValue = Record<string, unknown>;

function object(v: unknown): v is RecordValue {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function fields(v: RecordValue, allowed: string) {
  const keys = allowed.split(" ");
  return keys.length === Object.keys(v).length && keys.every(k => Object.hasOwn(v, k));
}

function integer(value: unknown, min: number, max: number) {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

function point(v: unknown): v is Point & RecordValue {
  return object(v) && integer(v.x, 0, WIDTH) && integer(v.y, 0, HEIGHT);
}

function id(v: unknown) {
  return typeof v === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(v);
}

function name(v: unknown, max: number) {
  return typeof v === "string" && !!v.trim() && v.length <= max && !/[\r\n]/.test(v);
}

const side = (v: unknown) => v === "T" || v === "CT";

function item(v: unknown): v is Item {
  if (!object(v) || !id(v.id)) return false;
  switch (v.kind) {
    case "player":
      return fields(v, "id kind x y number name team") && point(v) && name(v.name, 16)
        && side(v.team) && integer(v.number, 1, MAX_ITEMS);
    case "flash": case "smoke": case "molotov":
      return fields(v, "id kind x y") && point(v);
    case "arrow": case "route":
      return fields(v, "id kind team points") && side(v.team) && Array.isArray(v.points)
        && v.points.length >= 2 && v.points.length <= (v.kind === "arrow" ? 2 : MAX_POINTS)
        && v.points.every(p => object(p) && fields(p, "x y") && point(p))
        && v.points.some((p, _, points) => p.x !== points[0].x || p.y !== points[0].y);
    default: return false;
  }
}

function validate(t: unknown): asserts t is Tactic {
  if (!object(t) || !fields(t, "id name description map side items") || !id(t.id) || !name(t.name, 60)
    || !side(t.side) || typeof t.description !== "string" || t.description.length > 300)
    throw new Error("Invalid tactic details. Check the name, side and description.");
  if (typeof t.map !== "string" || !Object.hasOwn(maps, t.map))
    throw new Error("Unknown map. Choose a tactic exported from a supported board.");
  if (!Array.isArray(t.items) || t.items.length > MAX_ITEMS || !t.items.every(item))
    throw new Error("Invalid board elements. Check their types, limits and map positions.");
  if (new Set(t.items.map(i => i.id)).size !== t.items.length)
    throw new Error("The board contains duplicate element IDs.");
}

function parse(raw: string): RecordValue {
  let obj: unknown;
  try { obj = JSON.parse(raw); }
  catch { throw new Error("Invalid JSON. Choose a file exported from CS2 Stratboard."); }
  if (!object(obj) || obj.version !== VERSION)
    throw new Error("Unsupported file version. Choose a version 1 tactic.");
  return obj;
}

export function importTactic(raw: string): Tactic {
  if (new Blob([raw]).size > MAX_BYTES) throw new Error("Choose a JSON file smaller than 4 MB.");
  const data = parse(raw);
  if (!fields(data, "version tactic")) throw new Error("Expected one CS2 Stratboard tactic.");
  validate(data.tactic);
  return data.tactic;
}

export function exportTactic(tactic: Tactic) {
  validate(tactic);
  return JSON.stringify({ version: VERSION, tactic });
}

export function loadLibrary(store: Pick<Storage, "getItem">): Tactic[] {
  const raw = store.getItem(STORAGE_KEY);
  if (raw === null) return [];
  const data = parse(raw);
  if (!fields(data, "version tactics") || !Array.isArray(data.tactics))
    throw new Error("Unable to read the saved tactics.");
  const tactics = data.tactics.map((t: unknown) => { validate(t); return t; });
  if (new Set(tactics.map(t => t.id)).size !== tactics.length || tactics.some(t => t.id.startsWith("example-")))
    throw new Error("Invalid local library.");
  return tactics;
}

// Refuse to overwrite unreadable data or changes made in another tab.
export function writeLibrary(store: Pick<Storage, "getItem" | "setItem">, previous: Tactic[], tactics: Tactic[]) {
  let current;
  try { current = loadLibrary(store); }
  catch { throw new Error("Local storage is unavailable or damaged. Export your tactic as JSON."); }
  if (JSON.stringify(previous) !== JSON.stringify(current))
    throw new Error("Your library changed in another tab. Export this tactic, then reload.");
  try {
    store.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, tactics }));
  } catch {
    throw new Error("Couldn’t write to this browser. Check storage space or export as JSON.");
  }
}
