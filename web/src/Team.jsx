import React from "react";
export function Team({ match, side }) {
  const name = side ? match.away : match.home;
  return (
    <span className="team">
      <span className="badge">
        {match.icons?.[side] || name.slice(0, 2).toUpperCase()}
      </span>
      {name}
    </span>
  );
}
