import { Scorecard } from "./Scorecard";
import { Schedule } from "./Schedule";
import React from "react";
import { Activity } from "lucide-react";
export function Timeline({ match: m }) {
  if (m.source && m.status === "Upcoming") return <Schedule match={m} />;
  if (m.source)
    return (
      <section>
        <Scorecard match={m} />
        <h3>Match information</h3>
        <p>
          {m.start.length === 10 ? m.start : new Date(m.start).toLocaleString()}
        </p>
        {m.venue && <p>{m.venue}</p>}
        <h4>{m.detail || m.status}</h4>
        <small>Source · {m.source}</small>
        {m.source === "Cricsheet" && (
          <small>
            Contains <a href="https://cricsheet.org/">Cricsheet</a> data under
            the{" "}
            <a href="https://opendatacommons.org/licenses/by/1-0/">
              Open Data Commons Attribution License
            </a>
            .
          </small>
        )}
        <small>Checked {new Date(m.checked).toLocaleString()}</small>
      </section>
    );
  return (
    <section>
      <h3>
        <Activity size={18} /> Match timeline
      </h3>
      {[...m.events].reverse().map(({ minute, player, side, label }, i) => (
        <div className="event" key={i}>
          <b>{label || minute + "′"}</b>
          <span>
            {m.wickets
              ? "🏏"
              : m.sport === "Basketball"
                ? "🏀"
                : m.sport
                  ? "🏑"
                  : "⚽"}
          </span>
          <div>
            {player}
            <small>{side ? m.away : m.home}</small>
          </div>
        </div>
      ))}
      {!m.events.length && (
        <p>
          {m.start
            ? "Goal details unavailable on this feed."
            : m.status === "Upcoming"
              ? "Waiting for kick-off."
              : "Waiting for the first event."}
        </p>
      )}
    </section>
  );
}
