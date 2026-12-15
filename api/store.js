import { db } from "./db.js";
import { createCache } from "./redis.js";
const cache = createCache();
export async function restore(command = cache, storage = db) {
  try {
    const raw = await command("GET", "pitchside:v2");
    if (raw) return JSON.parse(raw);
  } catch {}
  return storage.read();
}
export async function persist(data) {
  await Promise.allSettled([
    db.write(data),
    cache("SET", "pitchside:v2", JSON.stringify(data), "EX", 300),
  ]);
}
