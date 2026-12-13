import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, Factory, X } from "lucide-react";
import { maps, type Player, type Side, type Tactic } from "@/lib/board";
import { boardsIn, groups, type MapId } from "@/lib/maps";
import { MapArtwork } from "./map-artwork";
import { tools } from "./tools";

export function Dialog({ title, children, close, className }: { title: string; children: ReactNode; close: () => void; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement;
    dialog.showModal();
    const input = dialog.querySelector("input");
    if (input) { input.focus(); input.select(); }
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={ref} className={className} aria-labelledby="dialog-title" onCancel={close} onClick={e => {
    if (e.target === e.currentTarget) close();
  }}>
    <div className="dialog-inner">
      <div className="flex items-center justify-between gap-3">
        <h2 id="dialog-title">{title}</h2>
        <button aria-label="Close dialog" onClick={close}><X size={19} /></button>
      </div>
      {children}
    </div>
  </dialog>;
}

export function Actions({ close, label, danger = false }: { close: () => void; label: string; danger?: boolean }) {
  return <div className="flex justify-end gap-2 mt-6">
    <button type="button" className="outline-btn" onClick={close}>Cancel</button>
    <button type="submit" className={danger ? "destructive" : "primary"}>{label}</button>
  </div>;
}

export function PlayerDialog({ player, close, apply }: { player: Player; close: () => void; apply: (item: Player) => void }) {
  return <Dialog title="Edit player" close={close}>
    <form onSubmit={e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      apply({ ...player, name: String(f.get("name")).trim(), number: Number(f.get("number")), team: f.get("team") as Side });
    }}>
      <label>Name<input name="name" required maxLength={16} pattern=".*\S.*" defaultValue={player.name} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label>Number<input type="number" name="number" required min={1} max={200} defaultValue={player.number} /></label>
        <label>Team<select name="team" defaultValue={player.team}><option>T</option><option>CT</option></select></label>
      </div>
      <Actions label="Apply" close={close} />
    </form>
  </Dialog>;
}

export function TacticDialog({ tactic, title, label, close, apply }: {
  tactic: Tactic; title: string; label: string; close: () => void; apply: (item: Tactic) => void;
}) {
  const [map, setMap] = useState(tactic.map);
  return <Dialog title={title} close={close}>
    <form onSubmit={e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      apply({ ...tactic, name: String(f.get("name")).trim(), map,
        side: f.get("side") as Side, description: String(f.get("description")).trim() });
    }}>
      <label>Tactic name<input name="name" required pattern=".*\S.*" placeholder="Give your tactic a name" maxLength={60} defaultValue={tactic.name} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label>Map<select name="map" value={map} onChange={e => setMap(e.target.value as MapId)}>
          {groups.map(([group, name]) => <optgroup key={group} label={name}>
            {boardsIn(group).map(id => <option key={id} value={id}>{maps[id].name}</option>)}
          </optgroup>)}
        </select></label>
        <label>Side<select name="side" defaultValue={tactic.side}>
          <option value="T">T side</option><option value="CT">CT side</option>
        </select></label>
      </div>
      {map !== tactic.map && tactic.items.length > 0 && <p role="status">Existing markers and paths will keep their positions on the new map.</p>}
      <label>Description<textarea name="description" rows={3} maxLength={300} placeholder="What should the team do?" defaultValue={tactic.description} /></label>
      <Actions label={label} close={close} />
    </form>
  </Dialog>;
}

export function MapDialog({ current, choose, close }: { current: MapId; choose: (map: MapId) => void; close: () => void }) {
  return <Dialog title="Choose map" className="map-dialog" close={close}>
    <p>Choose another map to start a blank board. Saved tactics stay in your library.</p>
    {groups.map(([group, title]) => <div key={group} className="map-group" data-group={group}>
      <h3>{title}</h3>
      <div className="map-grid">
        {boardsIn(group).map(id => <button key={id} className="map-choice" aria-pressed={id === current}
          aria-label={maps[id].name} onClick={() => choose(id)}>
          {id === "foundry" ? <Factory size={22} /> :
            <svg className="map-thumb" viewBox="-20 -20 1040 840" aria-hidden="true"><MapArtwork id={id} preview /></svg>}
          <span>{maps[id].name}</span>
          {maps[id].art !== "vector" && <small>Schematic</small>}
          {id === current && <Check size={18} className="chosen" />}
        </button>)}
      </div>
    </div>)}
    <p className="map-credit">Schematics are not to scale. Minimaps by <a href="https://setpos.gg" rel="noopener noreferrer" target="_blank">setpos.gg</a>.</p>
  </Dialog>;
}

export function Shortcuts({ close }: { close: () => void }) {
  return <Dialog title="Keyboard shortcuts" close={close}>
    <div className="grid grid-cols-2 gap-x-6 gap-y-2 my-4">
      {tools.map(t => <span className="key-pair" key={t.key}>{t.title}<kbd>{t.key}</kbd></span>)}
    </div>
    <hr />
    <div className="grid gap-2 my-4">
      {[["Undo", "Ctrl Z"], ["Redo", "Ctrl Shift Z"], ["Save tactic", "Ctrl S"], ["Select or place on board", "Enter"],
        ["Move selection", "↑ ↓ ← →"], ["Move faster", "Shift + arrow"], ["Delete selection", "Del"],
        ["Cancel or deselect", "Esc"], ["Show shortcuts", "?"]].map(([label, key]) =>
        <span className="key-pair" key={key}>{label}<kbd>{key}</kbd></span>)}
    </div>
    <p>Use ⌘ instead of Ctrl on Mac. Tab to the board to place an element at the center, or to an element to select it.</p>
  </Dialog>;
}
