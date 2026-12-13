import type { MapOfKind } from "@/lib/maps";

type Radar = {
  // Center of the artwork and uniform scale in the source SVG's 1024-unit square.
  placement: [number, number, number];
  labels: [string, number, number][];
};

const radars: Record<MapOfKind<"vector">, Radar> = {
  ancient: {
    placement: [500, 506, .93],
    labels: [["A", 312, 267], ["B", 770, 418], ["CT Spawn", 520, 145], ["T Spawn", 492, 884],
      ["Mid", 469, 478], ["Donut", 317, 470], ["A Main", 195, 335], ["Ramp", 810, 555], ["Cave", 671, 415], ["Red", 487, 279]],
  },
  anubis: {
    placement: [520, 505, .84],
    labels: [["A", 760, 271], ["B", 331, 505], ["CT Spawn", 423, 231], ["T Spawn", 483, 931],
      ["Mid", 567, 451], ["Bridge", 551, 635], ["Canal", 723, 646], ["Main", 827, 417], ["Ruins", 334, 713], ["Palace", 417, 420]],
  },
  cache: {
    placement: [500, 526, 1.05],
    labels: [["A", 324, 268], ["B", 353, 828], ["CT Spawn", 92, 459], ["T Spawn", 911, 601],
      ["Mid", 447, 551], ["Garage", 608, 556], ["A Main", 437, 264], ["Checkers", 492, 765], ["B Main", 653, 744], ["Highway", 322, 426]],
  },
  dust2: {
    placement: [513, 512, .81],
    labels: [["A", 813, 174], ["B", 216, 127], ["CT Spawn", 647, 212], ["T Spawn", 387, 919],
      ["Mid", 476, 467], ["Short", 565, 363], ["Long", 904, 400], ["Pit", 930, 610], ["Upper Tunnels", 173, 457], ["Top Mid", 441, 640], ["Outside Long", 668, 665]],
  },
  inferno: {
    placement: [522, 512, .9],
    labels: [["A", 830, 696], ["B", 497, 222], ["CT Spawn", 911, 353], ["T Spawn", 104, 681],
      ["Banana", 464, 470], ["Mid", 587, 669], ["Second Mid", 421, 833], ["Arch", 778, 373], ["Library", 894, 554], ["Apartments", 579, 896], ["Pit", 920, 820]],
  },
  mirage: {
    placement: [522, 517, 1.09],
    labels: [["A", 558, 785], ["B", 230, 288], ["CT Spawn", 298, 719], ["T Spawn", 900, 369],
      ["Mid", 595, 456], ["Top Mid", 718, 346], ["Connector", 521, 577], ["Window", 350, 542], ["Market", 248, 439], ["Apartments", 423, 188], ["Palace", 776, 766], ["Ramp", 725, 652]],
  },
  nuke: {
    placement: [525, 526, 1.06],
    labels: [["A", 590, 512], ["CT Spawn", 836, 476], ["T Spawn", 203, 555], ["Outside", 554, 701],
      ["Lobby", 462, 521], ["Ramp", 578, 372], ["Garage", 751, 654], ["Secret ↓", 746, 742], ["Silo", 506, 656]],
  },
  cobblestone: {
    placement: [490, 493, .82],
    labels: [["A", 193, 918], ["B", 804, 755], ["CT Spawn", 285, 892], ["T Spawn", 592, 92],
      ["Mid", 313, 476], ["Long A", 112, 550], ["Long B", 740, 614], ["Drop", 618, 533], ["Connector", 449, 784], ["Courtyard", 341, 272]],
  },
};

export function VectorMap({ id, preview }: { id: MapOfKind<"vector">; preview: boolean }) {
  const { placement: [cx, cy, scale], labels } = radars[id];
  return <g transform={`translate(500 400) scale(${scale}) translate(${-cx} ${-cy})`}>
    <image href={`/maps/${id}.svg`} width="1024" height="1024" />
    {!preview && labels.map(([label, x, y]) => {
      const site = label.length === 1;
      return <text key={label} x={x} y={y} dy=".35em" textAnchor="middle" fill={site ? "#ffb376" : "#f2f4f6"}
        stroke="#1b1f24" strokeWidth={site ? 6 : 4} strokeLinejoin="round" paintOrder="stroke"
        fontWeight={site ? 900 : 700} fontSize={site ? 35 : 16} letterSpacing={site ? 0 : 1}>
        {label.toUpperCase()}
      </text>;
    })}
  </g>;
}
