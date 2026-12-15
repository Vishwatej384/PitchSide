export function changes(before, after) {
  return after.filter((m) => {
    const old = before.find((x) => x.id === m.id);
    return (
      old &&
      old.cycle === m.cycle &&
      (!m.source || ["Live", "Latest", "Upcoming"].includes(old.status)) &&
      (m.source && m.wickets
        ? m.score.some(
            (n, i) => n > old.score[i] || m.wickets[i] > old.wickets[i],
          )
        : m.wickets
          ? m.events
              .slice(old.events.length)
              .some((e) => ["Four", "Six", "Wicket"].includes(e.player))
          : m.score.some((s, i) => s > (old.score[i] ?? 0)))
    );
  });
}
