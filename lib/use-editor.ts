import { useReducer, useState } from "react";
import { history, start, MAX_ITEMS, type Tactic, type Item, type Tool } from "./board";

export function useEditor(initial: Tactic, report: (message: string) => void) {
  const [state, dispatch] = useReducer(history, initial, start);
  const [tool, setTool] = useState<Tool>("select");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const tactic = state.current;
  const selected = tactic.items.find(item => item.id === selectedId);

  function choose(tool: Tool) {
    setTool(tool);
    setSelectedId(null);
  }

  function select(id: string | null) {
    setTool("select");
    setSelectedId(id);
  }

  function edit(tactic: Tactic) {
    dispatch({ type: "edit", tactic });
  }

  function change(item: Item) {
    const exists = tactic.items.some(i => i.id === item.id);
    if (!exists && tactic.items.length >= MAX_ITEMS) {
      report("This board is full. Remove an element before adding another.");
      return;
    }
    const items = exists ? tactic.items.map(i => i.id === item.id ? item : i) : [...tactic.items, item];
    edit({ ...tactic, items });
    select(item.id);
  }

  function remove(id: string) {
    edit({ ...tactic, items: tactic.items.filter(i => i.id !== id) });
    setSelectedId(null);
  }

  function open(tactic: Tactic) {
    dispatch({ type: "open", tactic });
    choose("select");
  }

  function step(type: "undo" | "redo") {
    dispatch({ type });
    choose("select");
  }

  return { tactic, tool, selected, choose, select, change, remove, open, edit, step,
    canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}
