import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Search } from "lucide-react";
import { Header } from "./Header";
import { Filters } from "./Filters";
import { Row } from "./Row";
import { Detail } from "./Detail";
import { useAlerts } from "./useAlerts";
import { useStored } from "./useStored";
import { useFeed } from "./useFeed";
import { filter } from "./filter";
import "./style.css";
function App() {
  const [demo, switchDemo] = useStored("demo", true);
  const [sport, choose] = useStored("sport", "Football");
  const [saved, save] = useStored("saved", []);
  const [tab, set] = useState("All");
  const [query, search] = useState("");
  const [id, select] = useState();
  const alerts = useAlerts();
  const feed = useFeed(demo ? "demo" : "real", alerts.notify);
  const matches = feed.matches.filter(
    (m) => (m.sport || "Football") === (demo ? sport : "Football"),
  );
  const rows = filter(matches, tab, saved, query);
  const focus = rows.find((m) => m.id === id) || rows[0];
  return (
    <>
      <Header
        demo={demo}
        toggle={() => {
          switchDemo(!demo);
          set("All");
          search("");
        }}
        online={feed.online}
      />
      <main>
        <div className="title">
          <div>
            <h1>Match centre</h1>
            <p>
              {demo
                ? sport === "Football"
                  ? "World Cup replays · 30× speed"
                  : "Simulated " + sport.toLowerCase() + " · Updates every 2s"
                : "Real football only · Other sports in Demo mode · football-data.org · Scores may be delayed"}{" "}
              {feed.updated &&
                "· Updated " + new Date(feed.updated).toLocaleTimeString()}
            </p>
          </div>
          <label>
            <Search size={18} />
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Search teams or competitions"
              aria-label="Search teams or competitions"
            />
          </label>
        </div>
        {feed.warning && <p role="status">{feed.warning}</p>}
        {demo && (
          <div className="sports" role="group" aria-label="Sport">
            {Object.entries({
              Football: "⚽",
              Cricket: "🏏",
              Basketball: "🏀",
              "Field hockey": "🏑",
            }).map(([name, icon]) => (
              <button
                key={name}
                aria-pressed={sport === name}
                onClick={() => {
                  choose(name);
                  set("All");
                  search("");
                  select(null);
                }}
              >
                <span aria-hidden="true">{icon}</span>
                {name}
              </button>
            ))}
          </div>
        )}
        <Filters matches={matches} value={tab} set={set} />
        <div className="grid">
          <div>
            {rows.map((m) => (
              <Row
                key={m.id}
                match={m}
                active={focus === m}
                select={() => {
                  select(m.id);
                  if (innerWidth < 800)
                    document.getElementById("details")?.scrollIntoView();
                }}
                saved={saved.includes(m.id)}
                toggle={() =>
                  save(
                    saved.includes(m.id)
                      ? saved.filter((i) => i !== m.id)
                      : [...saved, m.id],
                  )
                }
              />
            ))}
            {!rows.length && (
              <p>
                {feed.online === undefined
                  ? "Connecting to PitchSide…"
                  : tab === "Saved"
                    ? "Star a match to save it here."
                    : "No matching fixtures."}
              </p>
            )}
          </div>
          {focus && (
            <Detail
              match={focus}
              alerts={alerts.ids.includes(focus.id)}
              toggle={() => alerts.toggle(focus.id)}
            />
          )}
        </div>
        <div role="status" className="toast">
          {alerts.toast}
        </div>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
