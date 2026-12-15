import test from "node:test";
import assert from "node:assert/strict";
import { inningsCard, tourSchedule, teamCard } from "../api/scorecards.js";
import { merge } from "../api/scheduler.js";
import { filter } from "../web/src/filter.js";
test("Parse international tours and retire scheduled fixtures at start time", () => {
  const event = {
    "@type": "SportsEvent",
    sport: "Cricket",
    name: "2nd ODI, Sri Lanka tour of India, 2026",
    competitor: [{ name: "India" }, { name: "Sri Lanka" }],
    location: "Bengaluru",
    startDate: "2026-12-16T08:30:00Z",
  };
  const html =
    '<script type="application/ld+json">' +
    JSON.stringify({ mainEntity: [event] }) +
    "</script>";
  const matches = tourSchedule(html, 0);
  assert.equal(matches[0].competition, "Sri Lanka tour of India, 2026");
  assert.equal(filter(matches, "Upcoming", [], "bengaluru").length, 1);
  assert.deepEqual(merge([matches], Date.parse(event.startDate)), []);
  assert.deepEqual(tourSchedule(html, Date.parse(event.startDate)), []);
});
test("Calculate legal deliveries, boundary counts, byes and bowler wickets", () => {
  const ball = (runs, extras = {}, kind) => ({
    batter: "A",
    bowler: "B",
    runs: {
      batter: runs,
      extras: Object.values(extras).reduce((a, b) => a + b, 0),
    },
    extras,
    wickets: kind ? [{ kind, player_out: "A" }] : [],
  });
  const card = inningsCard({
    overs: [
      {
        deliveries: [
          ball(0, { wides: 1 }),
          ball(4, { noballs: 1 }),
          ball(0, { byes: 2 }),
          ball(6),
          ball(0, {}, "caught"),
        ],
      },
    ],
  });
  assert.equal(card.legal, 3);
  assert.equal(card.extras, 4);
  assert.deepEqual(card.bowling[0], { name: "B", b: 3, r: 12, w: 1 });
  assert.deepEqual(card.batting[0], {
    name: "A",
    b: 4,
    r: 10,
    fours: 1,
    sixes: 1,
    out: "caught · B",
  });
  assert.equal(
    inningsCard({ overs: [{ deliveries: [ball(0, {}, "run out")] }] })
      .bowling[0].w,
    0,
  );
});
test("Keep quarter scores in team order and omit unsupported statistics", () => {
  const teams = [12, 18].map((value) => ({ linescores: [{ value }] }));
  assert.deepEqual(teamCard(teams, {}).periods, [[12], [18]]);
  assert.equal(teamCard([{}, {}], {}), undefined);
});
