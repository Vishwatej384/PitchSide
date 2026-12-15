export function scoreline(m) {
  return m.score
    .map((n, i) => (m.wickets ? n + "/" + m.wickets[i] : n))
    .join(" – ");
}
export function action(m) {
  return m.wickets
    ? "Boundary & wicket"
    : m.sport === "Basketball"
      ? "Point"
      : "Goal";
}
