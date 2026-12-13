import { ChevronRight, Pencil, Shield, Swords, UserRoundPlus, Users, Layers, CircleHelp } from "lucide-react";
import { type Player, type Tactic, type Tool, type Utility, utilityNames } from "@/lib/board";
import { utilityColors, utilityIcons } from "./scene";

type Props = {
  tactic: Tactic; example: boolean; selected?: string; edit: () => void;
  select: (id: string) => void; choose: (tool: Tool) => void;
};

export default function Overview({ tactic, selected, example, edit, select, choose }: Props) {
  const players = tactic.items.filter((item): item is Player => item.kind === "player");
  const TeamIcon = tactic.side === "T" ? Swords : Shield;
  return <>
    <section className="details">
      <div className="flex items-center gap-2">
        <h1>{tactic.name}</h1>
        <button aria-label="Edit tactic" title="Edit tactic" onClick={edit}><Pencil size={16} /></button>
      </div>
      <div className="badges">
        <span className={"side " + tactic.side}><TeamIcon size={14} />{tactic.side} side</span>
        {example && <span className="example" title="Illustrative tactic. No verified lineups."><CircleHelp size={13} />Example</span>}
      </div>
      {tactic.description && <p>{tactic.description}</p>}
    </section>
    <section>
      <div className="section-title">
        <Users size={16} />Players <span>{players.length}</span>
        <button className="ml-auto" aria-label="Add player" title={"Add " + tactic.side + " player"} onClick={() => choose(tactic.side)}><UserRoundPlus size={17} /></button>
      </div>
      {players.length ? players.map(p => <button key={p.id} className="row" aria-pressed={selected === p.id} onClick={() => select(p.id)}>
        <span className={"number " + p.team}>{p.number}</span>
        <span className="truncate">{p.name}</span>
        <span className={"team ml-auto " + p.team}>{p.team}</span>
        <ChevronRight className="chevron" size={14} />
      </button>) : <p>Choose a T or CT marker, then tap the map to add a player.</p>}
    </section>
    <section>
      <div className="section-title"><Layers size={16} />Utility</div>
      {(Object.keys(utilityNames) as Utility[]).map(u => {
        const Icon = utilityIcons[u];
        return <button className="row" key={u} onClick={() => choose(u)} aria-label={"Place " + utilityNames[u].toLowerCase()}>
          <span className="symbol" style={{ color: utilityColors[u] }}><Icon size={18} /></span>
          {utilityNames[u]}<span className="count ml-auto">{tactic.items.filter(i => i.kind === u).length}</span>
        </button>;
      })}
    </section>
  </>;
}
