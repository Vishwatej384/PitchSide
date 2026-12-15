import React from "react";
import { Bell, BellRing } from "lucide-react";
import { Team } from "./Team";
import { Clock } from "./Clock";
import { Score } from "./Score";
import { Timeline } from "./Timeline";
export function Detail({ match: m, alerts, toggle }) {
  return (
    <aside id="details">
      <div className="pitch">
        <small>{m.competition}</small>
        <div className="versus">
          <Team match={m} side={0} />
          <div>
            <Score match={m} />
            <Clock match={m} />
          </div>
          <Team match={m} side={1} />
        </div>
        <button aria-pressed={alerts} onClick={toggle}>
          {alerts ? <BellRing size={16} /> : <Bell size={16} />}Goal alerts{" "}
          {alerts ? "on" : "off"}
        </button>
      </div>
      <Timeline match={m} />
    </aside>
  );
}
