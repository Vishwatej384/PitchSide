import React from "react";
import { Activity } from "lucide-react";
export function Timeline({ match: m }) {
  return (
    <section>
      <h3>
        <Activity size={18} /> Match timeline
      </h3>
      {[...m.events].reverse().map(({ minute, player, side }, i) => (
        <div className="event" key={i}>
          <b>{minute}′</b>
          <span>⚽</span>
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
              : "No goals yet."}
        </p>
      )}
    </section>
  );
}
