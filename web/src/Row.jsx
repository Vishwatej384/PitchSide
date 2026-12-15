import React from "react";
import { Star } from "lucide-react";
import { Team } from "./Team";
import { Clock } from "./Clock";
import { Score } from "./Score";
export function Row({ match: m, select, active, saved, toggle }) {
  return (
    <article className={active ? "active" : ""}>
      <button className="row" onClick={select} aria-pressed={active}>
        <span className="clock">
          <Clock match={m} />
        </span>
        <span>
          <small>
            {m.start &&
              new Date(m.start).toLocaleDateString(undefined, {
                month: "short",
                year: "numeric",
                day: "numeric",
                timeZone: m.start.length === 10 ? "UTC" : undefined,
              }) + " · "}
            {m.competition}
            {m.source === "Cricbuzz" ? " · " + m.detail : ""}
          </small>
          <Team match={m} side={0} />
          <Team match={m} side={1} />
        </span>
        <span className="result">
          <Score match={m} />
          {(m.card || m.source === "Cricsheet") && <small>Scorecard</small>}
        </span>
      </button>
      <button
        aria-label={"Save " + m.home + " v " + m.away}
        aria-pressed={saved}
        onClick={toggle}
      >
        <Star size={18} fill={saved ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
