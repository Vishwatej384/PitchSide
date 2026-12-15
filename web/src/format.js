export function scoreline(m) {
  return m.score
    .map((n, i) => (m.wickets ? n + "/" + m.wickets[i] : n))
    .join(" – ");
}
export function action(m) {
  return m.source && m.wickets
    ? "Score"
    : m.wickets
      ? "Boundary & wicket"
      : m.sport === "Basketball"
        ? "Point"
        : "Goal";
}
