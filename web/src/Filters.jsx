import React from "react";
import { Star } from "lucide-react";
export function Filters({ value, set, matches }) {
  return (
    <div className="filters">
      {[
        "All",
        ...(matches.some((m) => m.status === "Latest") ? ["Latest"] : []),
        ...(matches.some((m) => m.status === "Live") ? ["Live"] : []),
        "Upcoming",
        "Finished",
        "Saved",
      ].map((v) => (
        <button key={v} aria-pressed={value === v} onClick={() => set(v)}>
          {v === "Saved" && <Star size={14} />}
          {v}
          {["Live", "Upcoming"].includes(v) &&
            " " + matches.filter((m) => m.status === v).length}
        </button>
      ))}
    </div>
  );
}
