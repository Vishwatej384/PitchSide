import React, { useState, useEffect } from "react";

export function useHistory({ tab, sport, query, saved, demo, version }) {
  const [from, start] = useState(""),
    [to, end] = useState(""),
    [page, turn] = useState(0);
  const [result, show] = useState({});
  const archive = tab === "History";
  const needed = !demo && (archive || (tab === "Saved" && saved.length));
  const key = needed
    ? new URLSearchParams(
        archive
          ? { sport, q: query, from, to, page }
          : { sport, ids: saved.join(",") },
      ).toString()
    : "";
  useEffect(() => {
    turn(0);
  }, [sport, query, from, to, tab]);
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/history?" + key, {
          signal: controller.signal,
        });
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!controller.signal.aborted) show({ ...data, key });
      } catch {
        if (!controller.signal.aborted) show({ key, error: true });
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, version]);
  const data = key && result.key === key ? result : {};
  return {
    from,
    start,
    to,
    end,
    page,
    turn,
    matches: data.matches || [],
    more: data.more,
    error: data.error,
    loading: !!key && !data.key,
  };
}
export function History({ view: v }) {
  return (
    <div className="history">
      <div>
        <b>Match history</b>
        <small>Completed games · UTC dates</small>
      </div>
      <label>
        From
        <input
          type="date"
          max={v.to || undefined}
          value={v.from}
          onChange={(e) => v.start(e.target.value)}
        />
      </label>
      <label>
        To
        <input
          type="date"
          min={v.from || undefined}
          value={v.to}
          onChange={(e) => v.end(e.target.value)}
        />
      </label>
      <button
        onClick={() => {
          v.start("");
          v.end("");
          v.turn(0);
        }}
      >
        Clear dates
      </button>
      <div className="pages">
        <button disabled={!v.page} onClick={() => v.turn(v.page - 1)}>
          Previous
        </button>{" "}
        {v.page + 1}{" "}
        <button disabled={!v.more} onClick={() => v.turn(v.page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
