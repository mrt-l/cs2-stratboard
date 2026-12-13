import { memo } from "react";
import { maps, type MapId, type MapOfKind } from "@/lib/maps";
import Foundry from "./foundry";
import { Schematic } from "./schematics";
import { VectorMap } from "./vector-maps";

function isVector(id: MapId): id is MapOfKind<"vector"> {
  return maps[id].art === "vector";
}

export const MapArtwork = memo(function MapArtwork({ id, preview = false }: { id: MapId; preview?: boolean }) {
  if (id === "foundry") return <Foundry />;
  return <g fontFamily="Arial, sans-serif" aria-hidden="true" pointerEvents="none">
    {isVector(id) ? <VectorMap id={id} preview={preview} /> : <Schematic id={id} preview={preview} />}
    {!preview && <text x="500" y="843" fill="#b9c1cb" textAnchor="middle" fontSize="15" fontWeight="bold">
      {maps[id].name} · {isVector(id) ? "Minimaps by setpos.gg" : "Schematic · Not to scale"}
    </text>}
  </g>;
});
