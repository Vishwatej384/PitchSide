import React from "react";
export function Score({ match }) {
  return (
    <strong className="score">
      {match.score[0] == null || match.status === "Upcoming"
        ? "vs"
        : match.score.join(" – ")}
    </strong>
  );
}
