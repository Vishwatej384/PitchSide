import test from "node:test";
import assert from "node:assert/strict";
import { createCache } from "../api/redis.js";
import { restore } from "../api/store.js";
const env = {
  UPSTASH_REDIS_REST_URL: "example",
  UPSTASH_REDIS_REST_TOKEN: "token",
};
test("Avoid database queries on a cache hit", { timeout: 5000 }, async (t) => {
  assert.deepEqual(await restore(async () => '{"matches":[]}', {}), {
    matches: [],
  });
});
test(
  "Use direct database reads on quota exhaustion",
  { timeout: 5000 },
  async (t) => {
    const cache = createCache(env, async () => ({
      ok: false,
      json: async () => ({ error: "quota" }),
    }));
    assert.equal(await restore(cache, { read: async () => 42 }), 42);
  },
);
test("Recover from malformed Redis values", { timeout: 5000 }, async (t) => {
  assert.equal(await restore(async () => "{", { read: async () => 7 }), 7);
});
test("Throttle concurrent Redis operations", { timeout: 5000 }, async (t) => {
  let n = 0;
  const cache = createCache(env, async () => {
    n++;
    return { ok: true, json: async () => ({ result: 1 }) };
  });
  await Promise.all(Array.from({ length: 100 }, () => cache("GET", "test")));
  assert.equal(n, 1);
});
