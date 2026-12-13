import type { Item, Side, Tactic } from "./board";

const player = (team: Side, number: number, name: string, x: number, y: number): Item =>
  ({ id: team + number, kind: "player", team, number, name, x, y });

const route = (id: string, team: Side, ...points: [number, number][]): Item =>
  ({ id, kind: "route", team, points: points.map(([x, y]) => ({ x, y })) });

export const examples: Tactic[] = [
  {
    id: "example-a", name: "A Site Split", map: "foundry", side: "T",
    description: "Split A through mid and main. Block the rotation from CT and regroup on site.",
    items: [
      player("T", 1, "Entry", 827, 501),
      player("T", 2, "Support", 712, 602),
      player("T", 3, "Lurk", 448, 457),
      player("CT", 1, "Anchor", 845, 150),
      player("CT", 2, "Rotate", 358, 191),
      route("main", "T", [827,472], [827,395], [803,355], [803,284]),
      route("mid", "T", [474,442], [540,400], [595,400], [657,338], [657,272], [716,237]),
      route("support", "T", [741,591], [772,563], [772,470], [798,444]),
      route("rotate", "CT", [387,191], [445,191], [502,134], [593,134]),
      { id: "smoke1", kind: "smoke", x: 660, y: 189 },
      { id: "smoke2", kind: "smoke", x: 899, y: 304 },
      { id: "flash1", kind: "flash", x: 747, y: 357 },
      { id: "molotov1", kind: "molotov", x: 499, y: 307 },
    ],
  },
  {
    id: "example-b", name: "B Site Hold", map: "foundry", side: "CT",
    description: "Watch the two entrances to B. Keep a third player close to mid for a quick rotation.",
    items: [
      player("CT", 1, "Anchor", 130, 170), player("CT", 2, "Flex", 290, 252),
      player("CT", 3, "Rotate", 478, 198), player("T", 1, "Entry", 177, 530),
      route("flex", "CT", [295,280], [295,350], [245,400]),
      route("main", "T", [177,500], [177,415], [138,376], [138,310]),
      { id: "fire", kind: "molotov", x: 142, y: 281 },
      { id: "smoke", kind: "smoke", x: 369, y: 410 },
    ],
  },
  {
    id: "example-mid", name: "Mid Control", map: "foundry", side: "T",
    description: "Meet in the yard, then choose a lane. Leave one player behind to watch the flank.",
    items: [
      player("T", 1, "Lead", 354, 574), player("T", 2, "Trade", 527, 562),
      player("T", 3, "Watch", 526, 698), player("CT", 1, "Scout", 477, 214),
      route("left", "T", [354,541], [354,457], [413,398]),
      route("right", "T", [528,530], [528,462], [563,427]),
      { id: "arrow", kind: "arrow", team: "CT", points: [{ x: 457, y: 237 }, { x: 425, y: 318 }] },
      { id: "smoke", kind: "smoke", x: 533, y: 302 },
      { id: "flash", kind: "flash", x: 370, y: 364 },
    ],
  },
];
