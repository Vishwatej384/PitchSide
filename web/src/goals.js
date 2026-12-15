export function changes(before, after) {
  return after.filter((m) => {
    const old = before.find((x) => x.id === m.id);
    return (
      old &&
      old.cycle === m.cycle &&
      (m.wickets
        ? m.events
            .slice(old.events.length)
            .some((e) => ["Four", "Six", "Wicket"].includes(e.player))
        : m.score.some((s, i) => s > (old.score[i] ?? 0)))
    );
  });
}
