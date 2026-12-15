import { cards, inningsCard, teamCard, tourSchedule } from "./scorecards.js";
import { unzipSync, strFromU8 } from "fflate";
import { FootballProvider } from "./football.js";
const day = 86400000;
async function download(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw Error("HTTP " + r.status);
  return r;
}
export function scoreboard(data, sport) {
  return data.events.flatMap((e) => {
    const c = e.competitions?.[0],
      status = c?.status?.type || e.status?.type;
    if (!e.date || !status || c?.competitors?.length !== 2) return [];
    const teams = [...c.competitors].sort(
      (a, b) => Number(a.homeAway === "away") - Number(b.homeAway === "away"),
    );
    const names = teams.map((t) => t.team?.displayName);
    if (!names.every(Boolean)) return [];
    const state = status.completed
      ? "Finished"
      : status.state === "in"
        ? "Live"
        : status.name === "STATUS_SCHEDULED"
          ? "Upcoming"
          : status.description;
    const score = teams.map((t) =>
      state === "Upcoming" || t.score == null ? null : Number(t.score),
    );
    return [
      {
        id: "espn-" + sport.replaceAll(" ", "") + "-" + e.id,
        sport,
        competition: data.leagues[0].name,
        home: names[0],
        away: names[1],
        start: e.date,
        status: state,
        score,
        events: [],
        source: "ESPN",
        card: state === "Upcoming" ? undefined : teamCard(teams, c),
        venue: c.venue?.fullName,
        detail: status.detail,
      },
    ];
  });
}
export function cricket(data, id) {
  const { info, innings } = data;
  if (
    innings?.length !== 2 ||
    !info.outcome ||
    innings.some((i) => i.forfeited || i.super_over || !i.overs?.length)
  )
    return [];
  const runs = [],
    wickets = [];
  for (const i of innings) {
    const deliveries = i.overs.flatMap((o) => o.deliveries);
    runs.push(
      deliveries.reduce(
        (s, d) => s + d.runs.total,
        (i.penalty_runs?.pre || 0) + (i.penalty_runs?.post || 0),
      ),
    );
    wickets.push(
      deliveries
        .flatMap((d) => d.wickets || [])
        .filter((w) => w.kind !== "retired hurt").length,
    );
  }
  const { winner, by, result, method } = info.outcome;
  const margin = Object.entries(by || {})
    .map(([k, v]) => v + " " + k)
    .join(" ");
  return [
    {
      id: "cricket-" + id,
      sport: "Cricket",
      competition: info.event?.name || info.match_type,
      home: innings[0].team,
      away: innings[1].team,
      score: runs,
      wickets,
      start: info.dates.at(-1),
      status: "Finished",
      events: [],
      venue: info.venue,
      detail: winner
        ? winner +
          " won" +
          (margin ? " by " + margin : "") +
          (method ? " (" + method + ")" : "")
        : result,
      source: "Cricsheet",
    },
  ];
}
async function archive() {
  const r = await download(
    "https://cricsheet.org/downloads/recently_added_7_json.zip",
  );
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (bytes.length > 8000000) throw Error("Archive too large");
  let size = 0;
  const files = unzipSync(bytes, {
    filter: (f) =>
      /^\d+\.json$/.test(f.name) && (size += f.originalSize) < 32000000,
  });
  const games = Object.entries(files)
    .flatMap(([name, b]) =>
      cricket(JSON.parse(strFromU8(b)), name.split(".")[0]),
    )
    .sort((a, b) => b.start.localeCompare(a.start))
    .slice(0, 40);
  if (!games.length) throw Error("Empty archive");
  const next = games.map((m) => {
    const data = JSON.parse(strFromU8(files[m.id.slice(8) + ".json"]));
    return [
      m.id,
      data.innings.map((i) => inningsCard(i, data.info.balls_per_over)),
    ];
  });
  cards.clear();
  for (const [id, card] of next) cards.set(id, card);
  return games;
}
export function recent(xml) {
  const date = new Date(xml.match(/<pubDate>(.*?)<\/pubDate>/)?.[1]);
  if (!Number.isFinite(+date) || Date.now() - date > day) return [];
  return Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g)).flatMap(
    ([, item]) => {
      const id = item.match(/match\/(\d+)/)?.[1];
      const sides = item
        .match(/<title>(.*?)<\/title>/)?.[1]
        .replaceAll("*", "")
        .split(" v ")
        .map((t) => t.trim().match(/^(.+?) (\d+)\/(\d+)$/));
      if (!id || sides?.length !== 2 || !sides.every(Boolean)) return [];
      return [
        {
          id: "cricket-" + id,
          home: sides[0][1],
          away: sides[1][1],
          sport: "Cricket",
          competition: "Latest scores",
          source: "ESPNcricinfo",
          start: date.toISOString(),
          status: "Latest",
          score: sides.map((s) => +s[2]),
          wickets: sides.map((s) => +s[3]),
          events: [],
          detail: "Score update only · Match status unconfirmed",
        },
      ];
    },
  );
}
export function sources(offsets = [0, 1, 2, -1, -2, -3, -4, -5]) {
  const list = [
    ["archive", 360, archive],
    [
      "international",
      180,
      async () =>
        tourSchedule(
          await (
            await download(
              "https://www.cricbuzz.com/cricket-schedule/upcoming-series/international",
            )
          ).text(),
        ),
    ],
    [
      "rss",
      3,
      async () =>
        recent(
          await (
            await download("https://static.cricinfo.com/rss/livescores.xml")
          ).text(),
        ),
    ],
  ];
  for (const [sport, path] of [
    ["Football", "soccer/eng.1"],
    ["Football", "soccer/esp.1"],
    ["Basketball", "basketball/nba"],
    ["Field hockey", "field-hockey/womens-college-field-hockey"],
  ]) {
    for (const days of offsets) {
      const url =
        "https://site.api.espn.com/apis/site/v2/sports/" + path + "/scoreboard";
      list.push([
        path + days,
        days ? 180 : 5,
        async () => {
          const date = new Date(Date.now() - day * days)
            .toISOString()
            .slice(0, 10)
            .replaceAll("-", "");
          return scoreboard(
            await (await download(url + (days ? "?dates=" + date : ""))).json(),
            sport,
          );
        },
      ]);
    }
  }
  if (process.env.FOOTBALL_TOKEN)
    list.unshift([
      "fd",
      1,
      async () =>
        (await new FootballProvider().snapshot()).matches.map((m) => ({
          ...m,
          source: "football-data.org",
          sport: "Football",
        })),
    ]);
  return list;
}

// Fill short gaps after Render sleeps. Keep these fixtures out of the live snapshot.
export async function catchUp(record) {
  const jobs = sources([3, 4, 5, 6, 7]).filter(([key]) => key.includes("/"));
  for (const [key, , read] of jobs) {
    try {
      const matches = await read();
      await record(
        matches
          .filter((m) => m.status === "Finished")
          .map((m) => ({ ...m, checked: Date.now() })),
      );
    } catch {
      console.warn("Skipped unavailable history batch", key);
    }
  }
}
