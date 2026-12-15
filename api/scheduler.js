import { restore, persist } from "./store.js";
import { db } from "./db.js";
import { FootballProvider } from "./football.js";
export async function schedule(send) {
  const provider = new FootballProvider();
  let last;
  try {
    await db.init();
  } catch {
    console.warn("Database unavailable");
  }
  try {
    last = await restore();
    if (last) send({ ...last, warning: "Cached scores" });
  } catch {}
  if (!process.env.FOOTBALL_TOKEN) {
    send({
      matches: [],
      warning: "Real feed needs FOOTBALL_TOKEN on the server.",
    });
    return;
  }
  async function poll() {
    try {
      last = await provider.snapshot();
      send(last);
      await persist(last);
    } catch {
      if (!last) last = await restore().catch(() => undefined);
      send({
        ...last,
        matches: last?.matches || [],
        warning: process.env.FOOTBALL_TOKEN
          ? "Feed unavailable. Showing last known scores."
          : "Real feed needs FOOTBALL_TOKEN on the server.",
      });
    }
    setTimeout(poll, 60000).unref();
  }
  poll();
}
