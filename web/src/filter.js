export function filter(matches, tab, saved, query) {
  return matches.filter(
    (m) =>
      (tab === "All" ||
        (tab === "Saved" ? saved.includes(m.id) : tab === m.status)) &&
      [m.home, m.away, m.competition, m.detail, m.venue]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
}
