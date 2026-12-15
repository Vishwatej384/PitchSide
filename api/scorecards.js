import { createHash } from "node:crypto";

export function tourSchedule(html, now = Date.now()) {
  const matches = [];
  for (const [, body] of html.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    try {
      JSON.parse(body, (_, e) => {
        if (
          e?.["@type"] === "SportsEvent" &&
          e.sport === "Cricket" &&
          e.competitor?.length === 2 &&
          Date.parse(e.startDate) > now
        ) {
          const [home, away] = e.competitor.map((t) => t.name);
          const [detail, ...series] = e.name.split(", ");
          const id = createHash("sha256")
            .update([home, away, e.name, e.startDate].join("|"))
            .digest("hex")
            .slice(0, 20);
          matches.push({
            id: "tour-" + id,
            sport: "Cricket",
            start: e.startDate,
            venue: e.location,
            home,
            away,
            detail,
            competition: series.join(", ") || detail,
            source: "Cricbuzz",
            status: "Upcoming",
            score: [null, null],
            events: [],
          });
        }
        return e;
      });
    } catch {}
  }
  return matches;
}
export const cards = new Map();
export function inningsCard(i, perOver = 6) {
  const batting = new Map(),
    bowling = new Map();
  let legal = 0,
    extras = (i.penalty_runs?.pre || 0) + (i.penalty_runs?.post || 0);
  const player = (name) => {
    if (!batting.has(name))
      batting.set(name, {
        name,
        r: 0,
        b: 0,
        fours: 0,
        sixes: 0,
        out: "not out",
      });
    return batting.get(name);
  };
  for (const over of i.overs)
    for (const d of over.deliveries) {
      if (!d.batter || !d.bowler) continue;
      const bat = player(d.batter);
      if (d.non_striker) player(d.non_striker);
      if (!bowling.has(d.bowler))
        bowling.set(d.bowler, { name: d.bowler, b: 0, r: 0, w: 0 });
      const bowl = bowling.get(d.bowler);
      const x = d.extras || {};
      if (!x.wides) bat.b++;
      if (!x.wides && !x.noballs) {
        legal++;
        bowl.b++;
      }
      bat.r += d.runs.batter;
      extras += d.runs.extras;
      bowl.r += d.runs.batter + (x.wides || 0) + (x.noballs || 0);
      if (!d.runs.non_boundary) {
        if (d.runs.batter === 4) bat.fours++;
        if (d.runs.batter === 6) bat.sixes++;
      }
      for (const w of d.wickets || []) {
        const credited = [
          "bowled",
          "caught",
          "caught and bowled",
          "lbw",
          "stumped",
          "hit wicket",
        ].includes(w.kind);
        if (credited) bowl.w++;
        player(w.player_out).out = w.kind + (credited ? " · " + d.bowler : "");
      }
    }
  return {
    batting: [...batting.values()],
    bowling: [...bowling.values()],
    legal,
    perOver,
    extras,
  };
}
export function teamCard(teams, c) {
  const labels = {
    possessionPct: "Possession %",
    totalShots: "Shots",
    shotsOnTarget: "On target",
    wonCorners: "Corners",
    foulsCommitted: "Fouls",
    rebounds: "Rebounds",
    assists: "Assists",
    fieldGoalsMade: "Field goals",
    threePointFieldGoalsMade: "Three-pointers",
    freeThrowsMade: "Free throws",
  };
  const stats = [];
  for (const [name, label] of Object.entries(labels)) {
    const values = teams.map(
      (t) => t.statistics?.find((s) => s.name === name)?.displayValue,
    );
    if (values.every((v) => v != null)) stats.push([label, ...values]);
  }
  const periods = teams.map(
    (t) => t.linescores?.map((s) => s.displayValue ?? s.value) || [],
  );
  const goals = (c.details || [])
    .filter((d) => d.scoringPlay)
    .map((d) => [
      d.clock?.displayValue,
      d.athletesInvolved?.[0]?.displayName || d.type?.text,
      d.type?.text,
    ]);
  return stats.length || periods[0].length || goals.length
    ? { stats, periods, goals }
    : undefined;
}
