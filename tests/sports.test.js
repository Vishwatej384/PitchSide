import test from "node:test";
import assert from "node:assert/strict";
import { simulations } from "../api/sports.js";
import { changes } from "../web/src/goals.js";
import { scoreline } from "../web/src/format.js";
const india = (t) => simulations(t * 2000)[0];
test("Six legal balls complete an over and a wicket changes the scoreline", () => {
  assert.equal(india(5).clock, "17.5 ov");
  assert.equal(india(6).clock, "18.0 ov");
  assert.equal(scoreline(india(6)), "174/6 – 151/5");
  assert.equal(india(6).summary, "Australia need 24 from 12 balls");
});
test("Cricket alerts cover boundaries and wickets only", () => {
  for (const t of [1, 2, 3, 4, 5, 6, 7, 27])
    assert.equal(
      changes([india(t - 1)], [india(t)]).length,
      [2, 5, 7].includes(t) ? 1 : 0,
    );
});
test("Stop a chase at the target or after twenty overs", () => {
  assert.equal(india(17).summary, "Australia won by 5 wickets");
  assert.equal(india(26).events.length, 17);
  const second = simulations(18000)[1];
  assert.equal(second.clock, "20.0 ov");
  assert.match(second.summary, /England won/);
});
test("Every sport has live action throughout its loop", () => {
  for (let t = 0; t < 864; t++) {
    const matches = simulations(t * 2000);
    assert.equal(new Set(matches.map((m) => m.id)).size, 7);
    assert.equal(
      new Set(matches.filter((m) => m.status === "Live").map((m) => m.sport))
        .size,
      3,
    );
  }
});
