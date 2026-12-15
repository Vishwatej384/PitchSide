import { restore, persist } from "./store.js";
import { db } from "./db.js";
import { sources, catchUp } from "./results.js";

export function merge(batches, now = Date.now()) {
  const unique = new Map();
  for (const games of batches)
    for (const m of games) {
      if (m.status === "Upcoming" && Date.parse(m.start) <= now) continue;
      const existing = unique.get(m.id);
      if (
        existing &&
        existing.checked >= m.checked - 60000 &&
        !(m.status === "Finished" && existing.status !== "Finished")
      )
        continue;
      const stale =
        (now - m.checked > 900000 && ["Live", "Latest"].includes(m.status)) ||
        (m.status === "Upcoming" && Date.parse(m.start) < now - 900000);
      unique.set(m.id, stale ? { ...m, status: "Cached", clock: null } : m);
    }
  const rank = (m) =>
    ({ Live: 0, Latest: 1, Finished: 2, Upcoming: 3 })[m.status] ?? 4;
  return [...unique.values()].sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (a.status === "Upcoming" ? 1 : -1) *
        (Date.parse(a.start) - Date.parse(b.start)),
  );
}
export async function schedule(send, record = async () => {}) {
  const jobs = sources().map(([key, minutes, read]) => ({
    key,
    minutes,
    read,
    next: 0,
    games: [],
  }));
  try {
    await db.init();
    const last = await restore();
    if (last?.matches?.length) {
      await record(last.matches).catch(() =>
        console.warn("Archive unavailable"),
      );
      for (const job of jobs)
        job.games = last.matches.filter((m) => m.batch === job.key);
      send({
        matches: merge(jobs.map((j) => j.games)),
        warning: "Cached results · Refreshing…",
      });
    }
  } catch {
    console.warn("Starting without cached scores");
  }
  async function poll() {
    const due = jobs.filter((j) => j.next <= Date.now());
    if (due.length) {
      await Promise.all(
        due.map(async (job) => {
          try {
            const games = await job.read();
            job.games = games.map((m) => ({
              ...m,
              batch: job.key,
              checked: Date.now(),
            }));
            job.next =
              Date.now() +
              (games.some((m) => m.status === "Live")
                ? Math.min(job.minutes, 5)
                : job.minutes) *
                60000;
            job.failed = false;
          } catch {
            job.failed = true;
            job.next = Date.now() + Math.min(5, job.minutes) * 60000;
          }
        }),
      );
      const matches = merge(jobs.map((j) => j.games));
      const data = {
        matches,
        warning: !matches.length
          ? "No results available. Retrying automatically."
          : jobs.some((j) => j.failed)
            ? "Some sources are unavailable. Check the timestamp on each match."
            : undefined,
      };
      try {
        await record(matches);
      } catch {
        data.warning =
          "History update failed. Retrying during the next refresh.";
      }
      send(data);
      await persist(data);
    }
    setTimeout(poll, 60000).unref();
  }
  await poll();
  await catchUp(record);
}
