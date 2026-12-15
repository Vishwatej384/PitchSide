import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { historyStore } from "../api/history.js";
const game = {
  id: "cricket-99",
  sport: "Cricket",
  status: "Finished",
  source: "Cricsheet",
  start: "2026-11-02",
  home: "India",
  away: "Sri Lanka",
  score: [150, 151],
};
test("Archive survives restart, updates scores and retains innings", async () => {
  const file = mkdtempSync(tmpdir() + "/ps-") + "/history.sqlite";
  const a = historyStore(null, file);
  await a.record(
    [game, { ...game, id: "other", status: "Live" }, { ...game, id: "demo-1" }],
    new Map([[game.id, [{ extras: 4 }]]]),
  );
  a.close();
  const b = historyStore(null, file);
  await b.record([{ ...game, score: [150, 152] }]);
  const result = await b.list({ sport: "Cricket" });
  assert.equal(result.matches.length, 1);
  assert.deepEqual(result.matches[0].score, [150, 152]);
  assert.deepEqual(await b.card(game.id), [{ extras: 4 }]);
  assert.equal(
    (
      await b.list({
        sport: "Cricket",
        from: "2026-11-01",
        to: "2026-11-02",
        q: "INDIA",
      })
    ).matches.length,
    1,
  );
  assert.equal(
    (await b.list({ sport: "Cricket", from: "2026-11-03" })).matches.length,
    0,
  );
  b.close();
});
test("History paginates in a stable order and resolves saved IDs", async () => {
  const store = historyStore(null, ":memory:");
  await store.record(
    Array.from({ length: 83 }, (_, i) => ({ ...game, id: "m" + i })),
  );
  const first = await store.list({ sport: "Cricket" });
  assert.equal(first.more, true);
  assert.equal(first.matches.length, 20);
  assert.equal(
    (await store.list({ sport: "Cricket", page: "4" })).matches.length,
    3,
  );
  assert.equal(
    (await store.list({ sport: "Cricket", ids: "m2,m4" })).matches.length,
    2,
  );
  store.close();
});
