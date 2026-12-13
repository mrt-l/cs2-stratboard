import { Copy, FileJson, FileImage, Trash2, Plus, Upload, FolderOpen, BookOpen, ChevronRight } from "lucide-react";
import { maps, type Tactic } from "@/lib/board";
import { examples } from "@/lib/examples";
import { Dialog } from "./dialogs";

type Props = {
  current: string;
  saved: Tactic[];
  open: (tactic: Tactic) => void;
  copy: (tactic: Tactic) => void;
  remove: (tactic: Tactic) => void;
};

export function Library({ current, saved, open, copy, remove }: Props) {
  function row(tactic: Tactic, example: boolean) {
    return <div key={tactic.id} className="tactic-row" data-current={tactic.id === current}>
      <button onClick={() => open(tactic)} aria-current={tactic.id === current}>
        <span className="truncate">{tactic.name}</span>
        <span className="metadata"><span className={"team " + tactic.side}>{tactic.side} side</span> · {maps[tactic.map].name}</span>
      </button>
      <button aria-label={"Duplicate " + tactic.name} title="Duplicate" onClick={() => copy(tactic)}><Copy size={16} /></button>
      {!example && <button className="danger" aria-label={"Delete " + tactic.name} title="Delete tactic" onClick={() => remove(tactic)}><Trash2 size={16} /></button>}
    </div>;
  }
  return <>
    <section>
      <div className="section-title"><FolderOpen size={16} />Saved locally <span>{saved.length}</span></div>
      {saved.length ? saved.map(t => row(t, false)) : <p>Save a tactic to keep it in this browser. Export JSON to take it with you.</p>}
    </section>
    <section>
      <div className="section-title"><BookOpen size={16} />Examples</div>
      {examples.map(t => row(t, true))}
      <p>Illustrations only. These examples do not show verified lineups.</p>
    </section>
  </>;
}

export function LibraryActions({ create, upload }: { create: () => void; upload: () => void }) {
  return <div className="library-actions">
    <button className="outline-btn" onClick={create}><Plus size={17} />New tactic</button>
    <button className="outline-btn" onClick={upload}><Upload size={16} />Import</button>
  </div>;
}

export function ExportDialog({ close, download }: { close: () => void; download: (format: "png" | "json") => void }) {
  return <Dialog title="Export tactic" close={close}>
    <button className="file-choice" onClick={() => download("png")}>
      <FileImage /><span>Board image (PNG)<small>Full map with all players, utility and paths</small></span><ChevronRight size={17} />
    </button>
    <button className="file-choice" onClick={() => download("json")}>
      <FileJson /><span>Tactic file (JSON)<small>Editable copy for backup or import</small></span><ChevronRight size={17} />
    </button>
  </Dialog>;
}
