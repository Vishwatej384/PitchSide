import test from "node:test";
import assert from "node:assert/strict";
import { cricket, recent, scoreboard } from "../api/results.js";
import { merge } from "../api/scheduler.js";
test("Latest cricket scores are not inferred to be in play", () => {
  const [game] = recent(
    "<pubDate>" +
      new Date().toUTCString() +
      "</pubDate><item><title>New Zealand 123/4 * v India 130/8 </title><guid>match/123.html</guid></item>",
  );
  assert.deepEqual(game.score, [123, 130]);
  assert.deepEqual(game.wickets, [4, 8]);
  assert.equal(game.status, "Latest");
});
test("Count runs and exclude retired hurt from wickets", () => {
  const innings = ["A", "B"].map((team) => ({
    team,
    overs: [
      {
        deliveries: [
          { runs: { total: 4 }, wickets: [{ kind: "retired hurt" }] },
          { runs: { total: 0 }, wickets: [{ kind: "caught" }] },
        ],
      },
    ],
  }));
  const [m] = cricket(
    { info: { dates: ["2026-01-01"], outcome: { result: "tie" } }, innings },
    "1",
  );
  assert.deepEqual(m.wickets, [1, 1]);
  assert.deepEqual(m.score, [4, 4]);
});
test("Prefer a single fixture and expire stale live labels", () => {
  const m = { id: "1", status: "Live", checked: 1 };
  assert.equal(merge([[m], [m]], 1000000).length, 1);
  assert.equal(merge([[m]], 1000000)[0].status, "Cached");
});
test("Ignore placeholder ESPN events", () =>
  assert.deepEqual(scoreboard({ events: [{}] }, "Football"), []));
