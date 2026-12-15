import test from "node:test";
import assert from "node:assert/strict";
import { normalize } from "../api/normalize.js";
const fixture = {
  id: 1,
  homeTeam: { name: "A" },
  awayTeam: { name: "B" },
  competition: { name: "Cup" },
  score: { fullTime: { home: null, away: null } },
};
test("Preserve null scores before kickoff", { timeout: 5000 }, async (t) => {
  const game = normalize({ ...fixture, status: "TIMED" });
  assert.equal(game.status, "Upcoming");
  assert.deepEqual(game.score, [null, null]);
});
test(
  "Map half time to live and retain postponements",
  { timeout: 5000 },
  async (t) => {
    assert.equal(normalize({ ...fixture, status: "PAUSED" }).status, "Live");
    assert.equal(
      normalize({ ...fixture, status: "POSTPONED" }).status,
      "POSTPONED",
    );
  },
);
