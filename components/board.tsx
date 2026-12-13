import { useRef, useState, type PointerEvent, type RefObject } from "react";
import { ChevronRight, Crosshair, Minus, Plus, Scan, Trash2, Pencil, X, Keyboard, RotateCcw } from "lucide-react";
import {
  bound, inMap, itemName, maps, marker, translate, uid, MAX_POINTS, WIDTH, HEIGHT,
  type Item, type Line, type Point, type Tactic, type Tool,
} from "@/lib/board";
import { Scene } from "./scene";
import { tools, Tools } from "./tools";

type Gesture =
  | { kind: "pan"; start: Point; center: Point }
  | { kind: "draw"; line: Line }
  | { kind: "move"; start: Point; item: Item };

type Props = {
  svg: RefObject<SVGSVGElement | null>;
  tactic: Tactic;
  selected: Item | undefined;
  tool: Tool;
  choose: (tool: Tool) => void;
  select: (id: string | null) => void;
  change: (item: Item) => void;
  remove: (id: string) => void;
  edit: () => void;
  reset: () => void;
  help: () => void;
  showPanel: () => void;
};

const home = { x: WIDTH / 2, y: HEIGHT / 2 };
export const frame = { width: WIDTH + 124, height: HEIGHT + 124 };
export const fullView = [-62, -62, frame.width, frame.height].join(" ");

function withItem(tactic: Tactic, item: Item) {
  const exists = tactic.items.some(i => i.id === item.id);
  return { ...tactic, items: exists ? tactic.items.map(i => i.id === item.id ? item : i) : [...tactic.items, item] };
}

export default function Board({ svg, tactic, selected, tool, choose, select, change, remove, edit, reset, help, showPanel }: Props) {
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState(home);
  const [preview, setPreview] = useState<Item | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const w = frame.width / zoom, h = frame.height / zoom;

  function magnify(step: number) {
    const next = bound(zoom + step, .75, 4);
    setZoom(next);
    if (next <= 1) setCenter(home);
  }

  function point(e: PointerEvent<SVGSVGElement>) {
    return inMap(new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse()));
  }

  function down(e: PointerEvent<SVGSVGElement>) {
    if (!e.isPrimary || e.button !== 0 || gesture.current) return;
    const at = point(e);
    const id = (e.target as Element).closest("[data-item]")?.getAttribute("data-item");
    let item = tactic.items.find(i => i.id === id);
    // At fit-to-screen zoom a phone can render a player smaller than a fingertip.
    // Prefer a direct hit, then the nearest marker within a 44px touch target.
    if (!item && e.pointerType === "touch" && (tool === "select" || tool === "erase")) {
      const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
      let radius = 22 / e.currentTarget.getScreenCTM()!.a;
      for (const candidate of tactic.items) {
        if ("points" in candidate) continue;
        const distance = Math.hypot(candidate.x - x, candidate.y - y);
        if (distance < radius) { radius = distance; item = candidate; }
      }
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    if (tool === "pan") {
      gesture.current = { kind: "pan", start: { x: e.clientX, y: e.clientY }, center };
    } else if (tool === "erase") {
      if (item) remove(item.id);
    } else if (tool === "select") {
      select(item?.id ?? null);
      if (item) gesture.current = { kind: "move", item, start: at };
    } else if (tool === "arrow" || tool === "route") {
      gesture.current = { kind: "draw", line: { id: uid(), kind: tool, points: [at, at], team: tactic.side } };
    } else {
      change(marker(tool, at, tactic.items));
    }
  }

  function move(e: PointerEvent<SVGSVGElement>) {
    const g = gesture.current;
    if (!g || !e.isPrimary) return;
    const at = point(e);
    if (g.kind === "pan") {
      const scale = e.currentTarget.getScreenCTM()!.a;
      setCenter({
        x: bound(g.center.x - (e.clientX - g.start.x) / scale, 0, WIDTH),
        y: bound(g.center.y - (e.clientY - g.start.y) / scale, 0, HEIGHT),
      });
    } else if (g.kind === "move") {
      setPreview(translate(g.item, at.x - g.start.x, at.y - g.start.y));
    } else {
      const { points, kind } = g.line;
      const prev = points.at(-2)!;
      const append = kind === "route" && points.length < MAX_POINTS && Math.hypot(at.x - prev.x, at.y - prev.y) >= 8;
      g.line = { ...g.line, points: [...points.slice(0, -1), at, ...(append ? [at] : [])] };
      setPreview(g.line);
    }
  }

  function cancel() {
    gesture.current = null;
    setPreview(null);
  }

  function up(e: PointerEvent<SVGSVGElement>) {
    if (!e.isPrimary) return;
    const g = gesture.current;
    const at = point(e);
    if (g?.kind === "move") {
      change(translate(g.item, at.x - g.start.x, at.y - g.start.y));
    } else if (g?.kind === "draw") {
      const points = g.line.points.slice(0, -1);
      const prev = points.at(-1)!;
      if (Math.hypot(at.x - prev.x, at.y - prev.y) >= 5) points.push(at);
      if (points.length > 1) change({ ...g.line, points });
    }
    cancel();
  }

  function placeAtCenter() {
    const at = inMap(center);
    if (tool === "arrow" || tool === "route") {
      change({ id: uid(), team: tactic.side, kind: tool, points: [at, inMap({ x: at.x + (at.x > 850 ? -120 : 120), y: at.y })] });
    } else if (tool !== "pan" && tool !== "select" && tool !== "erase") {
      change(marker(tool, at, tactic.items));
    }
  }

  const hint = tools.find(t => t.tool === tool)!.title;
  return <main className="workspace" aria-label="Strategy board">
    <div className="drawing">
      <svg className="board" ref={svg} aria-label={maps[tactic.map].name + (maps[tactic.map].art === "vector" ? " minimap" : " schematic, not to scale")} role="group" tabIndex={0}
        viewBox={[center.x - w / 2, center.y - h / 2, w, h].join(" ")}
        data-tool={tool} onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onLostPointerCapture={cancel} onPointerCancel={cancel}
        onKeyDown={e => {
          if (e.target === e.currentTarget && e.key === "Enter") placeAtCenter();
          if (e.key === "Escape") cancel();
        }}>
        <Scene tactic={preview ? withItem(tactic, preview) : tactic} selected={selected?.id ?? null} select={select} />
      </svg>
    </div>
    <Tools current={tool} choose={choose} />
    {!selected && tool === "select" && <button className="mobile-title float-box" onClick={showPanel}>
      <span className="truncate">{tactic.name}</span><ChevronRight size={16} />
    </button>}
    <button className="reset float-box" aria-label="Reset board" title="Reset board" disabled={!tactic.items.length} onClick={reset}><RotateCcw size={18} /></button>
    <div className="zoom float-box">
      <button title="Zoom out" aria-label="Zoom out" disabled={zoom <= .75} onClick={() => magnify(-.25)}><Minus size={16} /></button>
      <button className="percentage" title="Actual size" onClick={() => {setCenter(home); setZoom(1);}}>{zoom * 100}%</button>
      <button title="Zoom in" aria-label="Zoom in" disabled={zoom >= 4} onClick={() => magnify(.25)}><Plus size={16} /></button>
      <span className="separator" />
      <button aria-label="Fit board" title="Fit board" onClick={() => {setCenter(home); setZoom(1);}}><Scan size={17} /></button>
    </div>
    <button className="shortcuts" onClick={help} aria-label="Keyboard shortcuts"><Keyboard size={18} /><span>Shortcuts</span></button>
    {selected ? <div className="context float-box">
      <strong>{itemName(selected)}</strong>
      {selected.kind === "player" && <button aria-label="Edit player" title="Edit player" onClick={edit}><Pencil size={16} /></button>}
      <button className="danger" aria-label="Delete element" title="Delete element" onClick={() => remove(selected.id)}><Trash2 size={17} /></button>
      <button aria-label="Deselect" title="Deselect" onClick={() => select(null)}><X size={17} /></button>
    </div> : tool !== "select" && <div role="status" className="context hint float-box">
      <Crosshair size={16} /> {hint} · {tool === "pan" ? "Drag to pan" : tool === "arrow" || tool === "route" ? "Drag to draw" : tool === "erase" ? "Tap to remove" : "Tap to place"}
    </div>}
  </main>;
}
