export function normalize(m) {
  return {
    id: "fd-" + m.id,
    home: m.homeTeam.name || "TBD",
    away: m.awayTeam.name || "TBD",
    competition: m.competition.name,
    start: m.utcDate,
    status: ["IN_PLAY", "PAUSED", "EXTRA_TIME", "PENALTY_SHOOTOUT"].includes(
      m.status,
    )
      ? "Live"
      : m.status === "FINISHED"
        ? "Finished"
        : ["SCHEDULED", "TIMED"].includes(m.status)
          ? "Upcoming"
          : m.status,
    score: [m.score.fullTime.home, m.score.fullTime.away],
    events: [],
  };
}
