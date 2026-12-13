"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, FolderOpen, Map as MapIcon, PanelRight, Redo2, Save, SlidersHorizontal, Undo2, X } from "lucide-react";
import Board from "@/components/board";
import { Actions, Dialog, MapDialog, PlayerDialog, Shortcuts, TacticDialog } from "@/components/dialogs";
import Overview from "@/components/overview";
import { tools } from "@/components/tools";
import { maps, translate, uid, type Tactic } from "@/lib/board";
import { importTactic, loadLibrary, MAX_BYTES, writeLibrary } from "@/lib/storage";
import { exportBoard } from "@/lib/download";
import { ExportDialog, Library, LibraryActions } from "@/components/library";
import { examples } from "@/lib/examples";
import type { MapId } from "@/lib/maps";
import { useEditor } from "@/lib/use-editor";

type Modal = "edit" | "player" | "reset" | "shortcuts" | "map" | "discard" | "new" | "save"
  | "delete" | "export" | "error" | "duplicate";

export default function Stratboard() {
  const [dialog, setDialog] = useState<Modal | null>(null);
  const [notice, setNotice] = useState("");
  const [panel, setPanel] = useState<boolean | null>(null);
  const [library, setLibrary] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const editor = useEditor(examples[0], setNotice);
  const { tactic, tool, selected, choose, select, change, remove, step } = editor;
  const [original, setOriginal] = useState<Tactic | null>(tactic);
  const [saved, setSaved] = useState<Tactic[]>([]);
  const [target, setTarget] = useState<Tactic>(examples[0]);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const example = examples.some(t => t.id === tactic.id);
  const pending = useRef<(() => void) | null>(null);
  const dirty = JSON.stringify(tactic) !== JSON.stringify(original);

  function close() { setDialog(null); }

  function collapseMobile() {
    if (window.matchMedia("(max-width: 900px)").matches) setPanel(null);
  }

  function open(next: Tactic, draft = false) {
    editor.open(next);
    setOriginal(draft ? null : next);
    setLibrary(false);
    collapseMobile();
    close();
  }

  function guard(action: () => void) {
    if (!dirty) return action();
    pending.current = action;
    setDialog("discard");
  }

  function fail(message: string) {
    setError(message);
    setDialog("error");
  }

  useEffect(() => {
    // Load only after hydration. The first render is also used to generate the static page.
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const tactics = loadLibrary(localStorage);
        setSaved(tactics);
        if (tactics.length) open(tactics[0]);
      } catch {
        fail("Couldn’t load local tactics. Existing data was left untouched. You can still export JSON.");
      }
    });
    return () => { active = false; };
    // The library is read once per mount, never on a board edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persist(next: Tactic[]) {
    try {
      writeLibrary(localStorage, saved, next);
      setSaved(next);
      return true;
    } catch (e) {
      fail(e instanceof Error && !(e instanceof DOMException) ? e.message : "Allow local storage or export this tactic as JSON.");
      return false;
    }
  }

  function save(next: Tactic) {
    const copy = examples.some(t => t.id === next.id) ? { ...next, id: uid() } : next;
    if (!persist([copy, ...saved.filter(t => t.id !== copy.id)])) return;
    if (tactic.id !== copy.id) open(copy);
    else { editor.edit(copy); setOriginal(copy); close(); }
    setNotice("Tactic saved in this browser.");
  }

  function requestSave() {
    if (!saved.some(t => t.id === tactic.id)) setDialog("save");
    else save(tactic);
  }

  function chooseMap(map: MapId) {
    if (tactic.map === map) return close();
    guard(() => open({
      id: uid(), name: maps[map].name + " plan", side: tactic.side,
      map, description: "", items: [],
    }));
  }

  function duplicate(t: Tactic) {
    const source = t.id === tactic.id ? tactic : t;
    setTarget({ ...source, id: uid(), name: source.name.slice(0, 53) + " (copy)" });
    setDialog("duplicate");
  }

  function deleteTactic() {
    const next = saved.filter(t => t.id !== target.id);
    if (!persist(next)) return;
    if (target.id === tactic.id) open(next[0] ?? examples[0]);
    else close();
    setNotice("Tactic deleted.");
  }

  async function upload(file: File) {
    try {
      if (file.size > MAX_BYTES) return fail("Choose a JSON file smaller than 4 MB.");
      const imported = importTactic(await file.text());
      guard(() => {
        open({ ...imported, id: uid() }, true);
        setNotice("Tactic imported. Save to keep a local copy.");
      });
    } catch (e) {
      fail(e instanceof Error ? e.message : "Couldn’t read this file. Choose a JSON export.");
    }
  }

  async function download(format: "png" | "json") {
    close();
    try {
      await exportBoard(format, tactic, svg.current!);
      setNotice(format.toUpperCase() + " download started.");
    } catch { fail("Couldn’t export this tactic. Try another format."); }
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
        if (key === "s") { e.preventDefault(); requestSave(); }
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
      <button className="map-btn" title="Choose map" aria-haspopup="dialog" onClick={() => setDialog("map")}>
        <MapIcon size={17} /><span className="truncate">{maps[tactic.map].name}</span><ChevronDown size={15} />
      </button>
      <div className="grow" />
      {dirty && <span className="dirty" aria-label="Unsaved changes" title="Unsaved changes"><span>Unsaved</span></span>}
      <div className="undo-group">
        <button aria-label="Undo" title="Undo (Ctrl Z)" disabled={!editor.canUndo} onClick={() => step("undo")}><Undo2 size={19} /></button>
        <button aria-label="Redo" title="Redo (Ctrl Shift Z)" disabled={!editor.canRedo} onClick={() => step("redo")}><Redo2 size={19} /></button>
      </div>
      <span className="separator" />
      <button className="outline-btn export" aria-label="Export" title="Export" onClick={() => setDialog("export")}><Download size={17} /><span>Export</span></button>
      <button className="primary save" aria-label="Save tactic" title="Save tactic (Ctrl S)" onClick={requestSave}><Save size={17} /><span>Save tactic</span></button>
      <button aria-label="Toggle sidebar" title="Toggle sidebar" className="toggle" onClick={() =>
        setPanel(!(panel ?? !window.matchMedia("(max-width: 900px)").matches))}><PanelRight size={20} /></button>
    </header>
    <div className="work-area">
      <Board key={tactic.id + ":" + tactic.map} svg={svg} tactic={tactic} selected={selected} tool={tool} choose={choose}
        select={select} change={change} remove={remove} edit={() => setDialog("player")}
        reset={() => setDialog("reset")} help={() => setDialog("shortcuts")}
        showPanel={() => { setLibrary(false); setPanel(true); }} />
      <aside aria-label="Tactic panel">
        <div className="tabs">
          <button aria-pressed={!library} onClick={() => setLibrary(false)}><SlidersHorizontal size={16} />Overview</button>
          <button aria-pressed={library} onClick={() => setLibrary(true)}><FolderOpen size={17} />Tactics</button>
          <button aria-label="Close sidebar" className="close-panel" onClick={() => setPanel(null)}><X size={18} /></button>
        </div>
        <div className="panel-scroll">
          {library ? <Library saved={saved} current={tactic.id} open={t => guard(() => open(t))}
            copy={t => guard(() => duplicate(t))} remove={t => { setTarget(t); setDialog("delete"); }} />
            : <Overview tactic={tactic} example={example}
            selected={selected?.id} edit={() => setDialog("edit")}
            choose={tool => { choose(tool); collapseMobile(); }} select={id => { select(id); collapseMobile(); }} />}
        </div>
        <LibraryActions create={() => guard(() => {
          setTarget({ id: uid(), name: "", map: tactic.map, side: tactic.side, description: "", items: [] });
          setDialog("new");
        })} upload={() => input.current?.click()} />
        <input ref={input} type="file" accept=".json,application/json" hidden aria-label="Import JSON"
          onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file); }} />
      </aside>
    </div>
    {notice && <div className="toast float-box" role="status">{notice}</div>}
    {dialog === "map" && <MapDialog current={tactic.map} choose={chooseMap} close={close} />}
    {dialog === "export" && <ExportDialog close={close} download={download} />}
    {dialog === "error" && <Dialog title="Something went wrong" close={close}>
      <p role="alert">{error}</p><button className="primary mt-5 ml-auto" onClick={close}>Close</button>
    </Dialog>}
    {dialog === "delete" && <Dialog title="Delete tactic?" close={close}>
      <form onSubmit={e => { e.preventDefault(); deleteTactic(); }}>
        <p>“{target.name}” will be removed from this browser. {dirty && target.id === tactic.id && "Unsaved changes will also be lost. "}This can’t be undone.</p>
        <Actions label="Delete tactic" close={close} danger />
      </form>
    </Dialog>}
    {dialog === "new" && <TacticDialog title="New tactic" label="Create tactic" tactic={target} close={close} apply={t => open(t, true)} />}
    {dialog === "save" && <TacticDialog title={example ? "Save a copy" : "Save tactic"} label="Save tactic" tactic={tactic} close={close} apply={save} />}
    {dialog === "duplicate" && <TacticDialog title="Duplicate tactic" label="Save copy" tactic={target} close={close} apply={save} />}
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
