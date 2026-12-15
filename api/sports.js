// Deterministic simulated finishes. Each tick lasts two seconds.
function phase(now, offset, length) {
  const tick = Math.floor(now / 2000) + offset;
  return { cycle: Math.floor(tick / length), step: tick % length };
}
function overs(balls) {
  return Math.floor(balls / 6) + "." + (balls % 6);
}
const chases = [
  [
    "India",
    "Australia",
    "🇮🇳",
    "🇦🇺",
    174,
    6,
    143,
    4,
    [1, 4, 0, 2, "W", 1, 6, 1, 0, 4, 1, 2, 0, 1, 4, 0, 6],
  ],
  [
    "England",
    "Pakistan",
    "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    "🇵🇰",
    161,
    8,
    128,
    5,
    [4, 1, 0, "W", 1, 2, 6, 0, 1, 1, 4, 0, 2, 1, "W", 4, 0, 1],
  ],
  [
    "New Zealand",
    "South Africa",
    "🇳🇿",
    "🇿🇦",
    189,
    5,
    157,
    3,
    [1, 2, 6, 1, 1, 0, 4, 0, 1, 1, 2, 1, 6, "W", 0, 1, 4, 2],
  ],
];
function chase([home, away, h, a, total, lost, start, down, balls], i, now) {
  const { cycle, step } = phase(now, i * 9, 27);
  const deliveries = balls.slice(0, step);
  const events = deliveries.map((value, index) => ({
    side: 1,
    label: overs(103 + index),
    player:
      value === "W"
        ? "Wicket"
        : value === 0
          ? "Dot ball"
          : value === 4
            ? "Four"
            : value === 6
              ? "Six"
              : value === 1
                ? "Single"
                : "Two runs",
  }));
  const runs = deliveries.reduce((sum, n) => sum + (Number(n) || 0), start);
  const wickets = down + deliveries.filter((n) => n === "W").length;
  const needed = total + 1 - runs,
    left = 18 - deliveries.length;
  const done = needed <= 0 || !left;
  return {
    sport: "Cricket",
    id: "chase-" + i,
    cycle,
    home,
    away,
    icons: [h, a],
    competition: "T20 · Chase",
    events,
    score: [total, runs],
    wickets: [lost, wickets],
    clock: overs(120 - left) + " ov",
    status: done ? "Finished" : "Live",
    summary:
      needed <= 0
        ? away + " won by " + (10 - wickets) + " wickets"
        : !left
          ? needed === 1
            ? "Match tied"
            : home + " won by " + (needed - 1) + " runs"
          : away +
            " need " +
            needed +
            " from " +
            left +
            " ball" +
            (left === 1 ? "" : "s"),
    target: total + 1,
  };
}
const fixtures = [
  ["Basketball", "Boston", "Miami", [92, 89], [2, -3, 1, -2, 3, -2, 2, -3, 2]],
  [
    "Basketball",
    "Dallas",
    "Denver",
    [101, 103],
    [-2, 3, -1, 2, -3, 2, -2, 1, -2],
  ],
  ["Field hockey", "India", "Germany", [2, 1], [-1, 1, -1, 1]],
  ["Field hockey", "Australia", "Spain", [1, 2], [1, -1, 1, -1]],
];
function quarter([sport, home, away, initial, points], i, now) {
  const { cycle, step } = phase(now, i * 16, 32);
  const score = [...initial],
    events = [];
  const basketball = sport === "Basketball";
  for (let j = 0; j < points.length; j++) {
    const tick = 1 + j * (basketball ? 3 : 8);
    if (tick > step) break;
    const side = Number(points[j] < 0),
      n = Math.abs(points[j]);
    score[side] += n;
    events.push({
      side,
      label: "0:" + String(52 - 2 * tick).padStart(2, "0"),
      player: basketball
        ? ["", "Free throw", "Two points", "Three-pointer"][n]
        : "Goal",
    });
  }
  return {
    sport,
    id: "quarter-" + i,
    cycle,
    home,
    away,
    competition: sport + " · Q4",
    events,
    score,
    clock: "0:" + String(Math.max(0, 52 - step * 2)).padStart(2, "0"),
    status: step >= 26 ? "Finished" : "Live",
  };
}
export function simulations(now = Date.now()) {
  return [
    ...chases.map((c, i) => chase(c, i, now)),
    ...fixtures.map((f, i) => quarter(f, i, now)),
  ];
}
