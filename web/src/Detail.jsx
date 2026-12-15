import { action } from "./format.js";
import React from "react";
import { Bell, BellRing } from "lucide-react";
import { Team } from "./Team";
import { Clock } from "./Clock";
import { Score } from "./Score";
import { Timeline } from "./Timeline";
export function Detail({ match: m, alerts, toggle, mobile, close }) {
  return (
    <aside id="details" className={mobile ? "opened" : ""}>
      {mobile && (
        <button className="back" onClick={close}>
          ← Back to matches
        </button>
      )}
      <div className="pitch" data-sport={m.sport}>
        <small>{m.competition}</small>
        {m.source === "Cricbuzz" && <h3>{m.detail}</h3>}
        <div className="versus">
          <Team match={m} side={0} />
          <div>
            <Score match={m} />
            <Clock match={m} />
          </div>
          <Team match={m} side={1} />
        </div>
        {m.summary && (
          <div className="chase">
            <small>
              Target {m.target} · {m.clock}
            </small>
            {m.summary}
          </div>
        )}
        {["Latest", "Live"].includes(m.status) && (
          <button aria-pressed={alerts} onClick={toggle}>
            {alerts ? <BellRing size={16} /> : <Bell size={16} />}
            {action(m)} alerts {alerts ? "on" : "off"}
          </button>
        )}
      </div>
      <Timeline match={m} />
    </aside>
  );
}
