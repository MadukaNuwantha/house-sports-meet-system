import { HOUSES, type HouseId, type PointsScheme, type Result, type SportsEvent } from "@hss/shared";

export function pointsFor(r: Result, e: SportsEvent | undefined, scheme: PointsScheme) {
  const base = scheme.places[r.place - 1] ?? 0;
  return e?.type === "relay" ? base * scheme.relayMultiplier : base;
}

export interface Standing {
  houseId: HouseId;
  points: number;
  firsts: number;
  seconds: number;
  thirds: number;
}

export function standings(results: Result[], events: SportsEvent[], scheme: PointsScheme): Standing[] {
  const map = new Map(HOUSES.map((h) => [h.id as HouseId, { houseId: h.id as HouseId, points: 0, firsts: 0, seconds: 0, thirds: 0 }]));
  for (const r of results) {
    const s = map.get(r.houseId)!;
    s.points += pointsFor(r, events.find((e) => e.id === r.eventId), scheme);
    if (r.place === 1) s.firsts++;
    if (r.place === 2) s.seconds++;
    if (r.place === 3) s.thirds++;
  }
  return [...map.values()].sort((a, b) => b.points - a.points || b.firsts - a.firsts);
}
