import React from "react";
export function Clock({ match: m }) {
  if (m.status === "Live")
    return (
      <b className="live">
        ● {m.clock ?? (m.minute != null ? m.minute + "′" : "Live")}
      </b>
    );
  if (m.status === "Upcoming")
    return m.start
      ? new Date(m.start).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "In " + -2 * m.minute + "s";
  return m.status === "Finished" ? "FT" : m.status;
}
