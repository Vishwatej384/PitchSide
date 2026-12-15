import React, { useEffect, useState } from "react";
const overs = (balls, n) => Math.floor(balls / n) + "." + (balls % n);
function Grid({ headers, rows }) {
  return (
    <table>
      <thead>
        <tr>
          {headers.map((v, i) => (
            <th key={i}>{v}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((v, j) => (
              <td key={j}>{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
function Innings({ match: m }) {
  const [cards, set] = useState(),
    [side, choose] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/scorecard/" + m.id, { signal: abort.signal })
      .then((r) => r.json())
      .then(set)
      .catch(() => set(null));
    return () => abort.abort();
  }, [m.id, m.checked]);
  if (!cards)
    return (
      <p>
        {cards === null
          ? "Player statistics unavailable for this match."
          : "Loading innings…"}
      </p>
    );
  const c = cards[side];
  return (
    <>
      <div className="innings">
        {[m.home, m.away].map((team, i) => (
          <button
            key={team}
            aria-pressed={side === i}
            onClick={() => choose(i)}
          >
            {team}
          </button>
        ))}
      </div>
      <div className="total">
        <b>
          {m.score[side]}/{m.wickets[side]}
        </b>{" "}
        {overs(c.legal, c.perOver)} overs · {c.extras} extras
      </div>
      <Grid
        headers={["Batting", "R", "B", "4s", "6s", "SR"]}
        rows={c.batting.map((b) => [
          <>
            {b.name}
            <small>{b.out}</small>
          </>,
          b.r,
          b.b,
          b.fours,
          b.sixes,
          b.b ? ((100 * b.r) / b.b).toFixed(1) : "–",
        ])}
      />
      <Grid
        headers={["Bowling", "O", "R", "W", "Econ"]}
        rows={c.bowling.map((b) => [
          b.name,
          overs(b.b, c.perOver),
          b.r,
          b.w,
          b.b ? ((b.r * c.perOver) / b.b).toFixed(2) : "–",
        ])}
      />
    </>
  );
}
export function Scorecard({ match: m }) {
  if (m.source === "Cricsheet")
    return (
      <>
        <h3>Scorecard</h3>
        <Innings match={m} key={m.id} />
      </>
    );
  if (m.source === "ESPNcricinfo")
    return (
      <a
        className="external"
        target="_blank"
        rel="noreferrer"
        href={
          "https://www.espncricinfo.com/ci/engine/match/" +
          m.id.slice(8) +
          ".html"
        }
      >
        View scorecard on ESPNcricinfo ↗
      </a>
    );
  if (!m.card) return null;
  const { stats, periods, goals } = m.card;
  return (
    <>
      <h3>Scorecard</h3>
      {periods[0].length > 0 && (
        <Grid
          headers={[
            "Team",
            ...periods[0].map((_, i) =>
              i < 4 ? "Q" + (i + 1) : "OT" + (i - 3),
            ),
            "Total",
          ]}
          rows={[m.home, m.away].map((t, i) => [t, ...periods[i], m.score[i]])}
        />
      )}
      {stats.length > 0 && (
        <Grid headers={["Match stats", m.home, m.away]} rows={stats} />
      )}
      {goals.length > 0 && (
        <Grid headers={["Minute", "Scorer", "Play"]} rows={goals} />
      )}
    </>
  );
}
