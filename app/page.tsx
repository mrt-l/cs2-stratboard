"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, FolderOpen, Map as MapIcon, PanelRight, Redo2, SlidersHorizontal, Undo2, X } from "lucide-react";
import Board from "@/components/board";
import { Actions, Dialog, MapDialog, PlayerDialog, Shortcuts, TacticDialog } from "@/components/dialogs";
import Overview from "@/components/overview";
import { tools } from "@/components/tools";
import { maps, translate, type Tactic } from "@/lib/board";
import { examples } from "@/lib/examples";
import { useEditor } from "@/lib/use-editor";

type Modal = "edit" | "player" | "reset" | "shortcuts" | "map" | "discard";

export default function Stratboard() {
  const [dialog, setDialog] = useState<Modal | null>(null);
  const [notice, setNotice] = useState("");
  const [panel, setPanel] = useState<boolean | null>(null);
  const [library, setLibrary] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const editor = useEditor(examples[0], setNotice);
  const { tactic, tool, selected, choose, select, change, remove, step } = editor;
  const [original, setOriginal] = useState(tactic);
  const pending = useRef<(() => void) | null>(null);
  const dirty = JSON.stringify(tactic) !== JSON.stringify(original);

  function close() { setDialog(null); }

  function collapseMobile() {
    if (window.matchMedia("(max-width: 900px)").matches) setPanel(null);
  }

  function open(next: Tactic) {
    editor.open(next);
    setOriginal(next);
    setLibrary(false);
    collapseMobile();
    close();
  }

  function guard(action: () => void) {
    if (!dirty) return action();
    pending.current = action;
    setDialog("discard");
  }

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 3800);
    return () => clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (dialog || e.altKey || (e.target as Element).matches("input,textarea,select,[contenteditable]")) return;
      const key = e.key.toLowerCase();
      if (e.metaKey || e.ctrlKey) {
        if (key === "z" || key === "y") {
          e.preventDefault();
          step(e.shiftKey || key === "y" ? "redo" : "undo");
        }
        return;
      }
      const option = tools.find(t => t.key.toLowerCase() === key);
      if (option) { choose(option.tool); collapseMobile(); }
      if (key === "?") setDialog("shortcuts");
      if (key === "escape") { choose("select"); collapseMobile(); }
      if (!selected) return;
      if (key === "delete" || key === "backspace") { e.preventDefault(); remove(selected.id); }
      const delta = e.shiftKey ? 20 : 3;
      const dx = key === "arrowleft" ? -delta : key === "arrowright" ? delta : 0;
      const dy = key === "arrowup" ? -delta : key === "arrowdown" ? delta : 0;
      if (dx || dy) { e.preventDefault(); change(translate(selected, dx, dy)); }
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  });

  return <div className="app" data-panel={panel === null ? "auto" : panel ? "open" : "closed"}>
    <header>
      <div className="brand">
        <svg width="35" height="35" viewBox="0 0 40 40" aria-hidden="true">
          <path fill="currentColor" d="M12 3h28l-5 8H16l-3 5H3zM6 17h27l-5 7H1zM28 37H0l5-8h19l3-5h10z" />
        </svg>
        <span>CS2 Stratboard</span>
      </div>
      <span className="separator brand-line" />
      <button className="map-btn" title="Training map details" onClick={() => setDialog("map")}>
        <MapIcon size={17} />{maps[tactic.map].name}<ChevronDown size={15} />
      </button>
      <div className="grow" />
      <div className="undo-group">
        <button aria-label="Undo" title="Undo (Ctrl Z)" disabled={!editor.canUndo} onClick={() => step("undo")}><Undo2 size={19} /></button>
        <button aria-label="Redo" title="Redo (Ctrl Shift Z)" disabled={!editor.canRedo} onClick={() => step("redo")}><Redo2 size={19} /></button>
      </div>
      <span className="separator" />
      <button aria-label="Toggle sidebar" title="Toggle sidebar" className="toggle" onClick={() =>
        setPanel(!(panel ?? !window.matchMedia("(max-width: 900px)").matches))}><PanelRight size={20} /></button>
    </header>
    <div className="work-area">
      <Board key={tactic.id} svg={svg} tactic={tactic} selected={selected} tool={tool} choose={choose}
        select={select} change={change} remove={remove} edit={() => setDialog("player")}
        reset={() => setDialog("reset")} help={() => setDialog("shortcuts")} />
      <aside aria-label="Tactic panel">
        <div className="tabs">
          <button aria-pressed={!library} onClick={() => setLibrary(false)}><SlidersHorizontal size={16} />Overview</button>
          <button aria-pressed={library} onClick={() => setLibrary(true)}><FolderOpen size={17} />Tactics</button>
          <button aria-label="Close sidebar" className="close-panel" onClick={() => setPanel(null)}><X size={18} /></button>
        </div>
        <div className="panel-scroll">
          {library ? <section>
            <div className="section-title">Examples</div>
            {examples.map(t => <button key={t.id} className="row" aria-pressed={t.id === tactic.id}
              onClick={() => guard(() => open(t))}>{t.name}<span className={"team ml-auto " + t.side}>{t.side}</span></button>)}
            <p>Illustrations only. These examples do not show verified lineups.</p>
          </section> : <Overview tactic={tactic} example={examples.some(t => t.id === tactic.id)}
            selected={selected?.id} edit={() => setDialog("edit")}
            choose={tool => { choose(tool); collapseMobile(); }} select={id => { select(id); collapseMobile(); }} />}
        </div>
      </aside>
    </div>
    {notice && <div className="toast float-box" role="status">{notice}</div>}
    {dialog === "map" && <MapDialog close={close} />}
    {dialog === "shortcuts" && <Shortcuts close={close} />}
    {dialog === "player" && selected?.kind === "player" && <PlayerDialog player={selected} close={close}
      apply={p => { change(p); close(); }} />}
    {dialog === "edit" && <TacticDialog title="Edit tactic" label="Apply" tactic={tactic} close={close}
      apply={t => { editor.edit(t); close(); }} />}
    {(dialog === "discard" || dialog === "reset") && <Dialog title={dialog === "reset" ? "Reset board?" : "Discard changes?"} close={close}>
      <form onSubmit={e => {
        e.preventDefault();
        close();
        if (dialog === "reset") { editor.edit({ ...tactic, items: [] }); choose("select"); }
        else pending.current?.();
      }}>
        <p>{dialog === "reset" ? "Remove all elements from the board. You can undo this action." : "Your changes to “" + tactic.name + "” haven’t been saved. Switching tactics will discard them."}</p>
        <Actions label={dialog === "reset" ? "Reset board" : "Discard changes"} close={close} danger />
      </form>
    </Dialog>}
  </div>;
}
