import { memo } from "react";
import { Cloud, Flame, Zap } from "lucide-react";
import { itemName, teamColor, type Line, type Pin, type Player, type Tactic } from "@/lib/board";
import Foundry from "./foundry";

const plans = { foundry: memo(Foundry) };
export const utilityIcons = { smoke: Cloud, flash: Zap, molotov: Flame };
export const utilityColors = { smoke: "#d1dae4", flash: "#ffda62", molotov: "#ff7957" };

function PlayerSymbol({ item }: { item: Player }) {
  const color = teamColor[item.team];
  const w = Math.max(50, Math.min(114, item.name.length * 8 + 16));
  return <>
    <circle r="29" fill="transparent" />
    {item.team === "T"
      ? <circle r="22" fill={color} stroke="#14181d" strokeWidth="4" />
      : <path d="M0 -23 L21 -15 V0 Q21 16 0 25 Q-21 16 -21 0 V-15Z" fill={color} stroke="#14181d" strokeWidth="4" />}
    <text fill="#11151a" y="7" fontSize={item.number > 99 ? 16 : 21} fontWeight="bold">{item.number}</text>
    <rect x={-w / 2} y="25" width={w} height="22" rx="5" fill="#14181c" />
    <text fill="#fafafa" fontSize="14" fontWeight="bold" y="41"
      textLength={item.name.length > 12 ? w - 12 : undefined} lengthAdjust="spacingAndGlyphs">{item.name}</text>
  </>;
}

function UtilitySymbol({ item }: { item: Pin }) {
  const Icon = utilityIcons[item.kind];
  const color = utilityColors[item.kind];
  return <>
    <circle r="31" fill={color} fillOpacity=".16" stroke={color} strokeDasharray="4 4" strokeWidth="1.8" />
    <circle r="19" fill="#171b20" stroke={color} strokeWidth="2" />
    <Icon x="-12" y="-12" size={24} strokeWidth={2.2} color={color} />
  </>;
}

function PathSymbol({ item, selected }: { item: Line; selected: boolean }) {
  const points = item.points.map(p => p.x + "," + p.y).join(" ");
  const last = item.points.at(-1)!;
  const prev = item.points.at(-2)!;
  const direction = (Math.atan2(last.y - prev.y, last.x - prev.x) * 180 / Math.PI).toFixed(3);
  const color = teamColor[item.team];
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <polyline points={points} stroke="transparent" strokeWidth="26" />
    {selected && <polyline data-editor="" points={points} stroke="#fff" strokeWidth="11" opacity=".8" />}
    <polyline points={points} stroke="#15191e" opacity=".7" strokeWidth="7" />
    <polyline points={points} stroke={color} strokeWidth="4.5" strokeDasharray={item.kind === "route" ? "10 9" : undefined} />
    <path d="M0 0L-18 -10L-14 0L-18 10Z" fill={color} stroke={color} strokeWidth="3"
      transform={`translate(${last.x} ${last.y}) rotate(${direction})`} />
  </g>;
}

export function Scene({ tactic, selected, select }: {
  tactic: Tactic; selected: string | null; select: (id: string) => void;
}) {
  const Plan = plans[tactic.map];
  // Paint paths first so a crossing never blocks access to a player.
  const items = [...tactic.items].sort((a, b) => Number("points" in b) - Number("points" in a));
  return <>
    <Plan />
    <g fontFamily="Arial, sans-serif" textAnchor="middle">
      {items.map(item => (
        <g key={item.id} data-item={item.id} role="button" aria-pressed={selected === item.id}
          aria-label={itemName(item)} tabIndex={0} transform={"points" in item ? undefined : `translate(${item.x} ${item.y})`}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              select(item.id);
            }
          }}>
          <title>{itemName(item)}</title>
          {"points" in item ? <PathSymbol item={item} selected={selected === item.id} /> : <>
            {selected === item.id && <circle data-editor="" r={item.kind === "player" ? 27 : 36} fill="none" stroke="#fff" strokeWidth="3" />}
            {item.kind === "player" ? <PlayerSymbol item={item} /> : <UtilitySymbol item={item} />}
          </>}
        </g>
      ))}
    </g>
  </>;
}
