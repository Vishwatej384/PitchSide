import test from "node:test";
import assert from "node:assert/strict";
import { DemoProvider } from "../api/demo.js";
const demo = new DemoProvider();
const at = (m) => demo.snapshot((m - 12) * 2000)[0];
test(
  "Replay one match minute every two seconds",
  { timeout: 5000 },
  async (t) => {
    assert.equal(at(12).minute, 12);
    assert.equal(at(13).minute, 13);
  },
);
test(
  "Hide future scorers until their recorded minute",
  { timeout: 5000 },
  async (t) => {
    assert.deepEqual(at(12).events, []);
    assert.deepEqual(at(13).score, [1, 0]);
  },
);
test(
  "Verify final scores against historical results",
  { timeout: 5000 },
  async (t) => {
    const scores = demo
      .snapshot(0)
      .map((m, i) => demo.snapshot((95 - m.minute) * 2000)[i].score);
    assert.deepEqual(scores, [
      [4, 3],
      [3, 3],
      [3, 2],
      [2, 3],
      [4, 1],
      [1, 7],
    ]);
  },
);
test(
  "Clear goals and change cycle between replays",
  { timeout: 5000 },
  async (t) => {
    assert.equal(at(95).status, "Finished");
    assert.equal(at(130).status, "Upcoming");
    assert.notEqual(at(130).cycle, at(95).cycle);
    assert.deepEqual(at(130).score, [0, 0]);
  },
);
test(
  "Keep at least one match live throughout a loop",
  { timeout: 5000 },
  async (t) => {
    for (let i = 0; i < 160; i++)
      assert.ok(demo.snapshot(i * 2000).some((m) => m.status === "Live"));
  },
);
