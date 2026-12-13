import {
  MousePointer2, Hand, MoveUpRight, Route, Eraser, UserRound, Shield,
  type LucideIcon,
} from "lucide-react";
import { type Tool } from "@/lib/board";
import { utilityIcons, utilityColors } from "./scene";

type Option = { tool: Tool; title: string; key: string; icon: LucideIcon; group?: boolean; color?: string };

export const tools: Option[] = [
  { tool: "select", title: "Select", key: "V", icon: MousePointer2 },
  { tool: "pan", title: "Pan", key: "H", icon: Hand },
  { tool: "T", title: "T player", key: "T", group: true, icon: UserRound, color: "#ff993f" },
  { tool: "CT", title: "CT player", key: "C", icon: Shield, color: "#6bbaff" },
  { tool: "route", title: "Route", key: "R", group: true, icon: Route },
  { tool: "arrow", title: "Arrow", key: "A", icon: MoveUpRight },
  { tool: "smoke", title: "Smoke", key: "S", group: true, icon: utilityIcons.smoke, color: utilityColors.smoke },
  { tool: "flash", title: "Flash", key: "F", icon: utilityIcons.flash, color: utilityColors.flash },
  { tool: "molotov", title: "Molotov", key: "M", icon: utilityIcons.molotov, color: utilityColors.molotov },
  { tool: "erase", title: "Erase", key: "E", group: true, icon: Eraser },
];

export function Tools({ current, choose }: { current: Tool; choose: (t: Tool) => void }) {
  return <div className="tools float-box" role="group" aria-label="Board tools">
    {tools.map(({ tool, key, title, icon: Icon, group, color }) =>
      <div key={tool} className={group ? "new-group" : ""}>
        <button aria-pressed={current === tool} aria-label={title} aria-keyshortcuts={key}
          style={{ color: current !== tool ? color : undefined }} onClick={() => choose(tool)}>
          <Icon size={21} />
          {(tool === "T" || tool === "CT") && <span className="tool-badge">{tool}</span>}
          <span className="tooltip" aria-hidden>{title} <kbd>{key}</kbd></span>
        </button>
      </div>
    )}
  </div>;
}
