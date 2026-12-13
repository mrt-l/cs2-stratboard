// Snapshot of the 5v5 queues on 13 December 2026. A board ID also identifies its floor.
export const maps = {
  ancient: { name: "Ancient", group: "Premier", art: "vector" },
  anubis: { name: "Anubis", group: "Premier", art: "vector" },
  cache: { name: "Cache", group: "Premier", art: "vector" },
  dust2: { name: "Dust II", group: "Premier", art: "vector" },
  inferno: { name: "Inferno", group: "Premier", art: "vector" },
  mirage: { name: "Mirage", group: "Premier", art: "vector" },
  nuke: { name: "Nuke · Upper", group: "Premier", art: "vector" },
  "nuke-lower": { name: "Nuke · Lower", group: "Premier", art: "sketch" },
  cobblestone: { name: "Cobblestone", group: "Competitive", art: "vector" },
  italy: { name: "Italy", group: "Competitive", art: "sketch" },
  office: { name: "Office", group: "Competitive", art: "sketch" },
  overpass: { name: "Overpass", group: "Competitive", art: "sketch" },
  train: { name: "Train", group: "Competitive", art: "sketch" },
  vertigo: { name: "Vertigo", group: "Competitive", art: "sketch" },
  foundry: { name: "Foundry", group: "Training", art: "original" },
} as const;

export type MapId = keyof typeof maps;
export type MapOfKind<K extends (typeof maps)[MapId]["art"]> = {
  [M in MapId]: (typeof maps)[M]["art"] extends K ? M : never
}[MapId];

export const groups = [
  ["Premier", "Premier & Competitive"],
  ["Competitive", "Competitive only"],
  ["Training", "Training"],
] as const;

export function boardsIn(group: (typeof groups)[number][0]) {
  return (Object.keys(maps) as MapId[]).filter(id => maps[id].group === group);
}
