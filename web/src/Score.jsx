import { scoreline } from "./format.js";
import React from "react";
export function Score({ match }) {
  return (
    <strong className={match.wickets ? "score cricket" : "score"}>
      {match.score[0] == null || match.status === "Upcoming"
        ? "vs"
        : scoreline(match)}
    </strong>
  );
}
