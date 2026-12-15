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
import { Account, useAccount } from "./Account";
function App() {
  const account = useAccount();
  const [page, go] = useState(location.pathname.slice(1));
  function navigate(next) {
    account.warn("");
    history.pushState({}, "", "/" + next);
    go(next);
  }
  React.useEffect(() => {
    const change = () => go(location.pathname.slice(1));
    window.addEventListener("popstate", change);
    return () => window.removeEventListener("popstate", change);
  }, []);
  if (!account.user && ["login", "signup"].includes(page))
    return <Account page={page} navigate={navigate} account={account} />;
  return <Dashboard account={account} navigate={navigate} />;
}
function Dashboard({ account, navigate }) {
  const [demo, switchDemo] = useStored("demo-v2", false);
  const [sport, choose] = useStored("sport", "Football");
  const [guest, store] = useStored("saved", []);
  const saved = account.user?.saved || guest;
  function save(next) {
    if (account.busy) return;
    if (account.user) account.run("saved", { saved: next });
    else store(next);
  }
  const [tab, set] = useState("All");
  const [query, search] = useState("");
  const [id, select] = useState();
  const alerts = useAlerts();
  const feed = useFeed(demo ? "demo" : "real", alerts.notify);
  const matches = feed.matches.filter((m) => (m.sport || "Football") === sport);
  const rows = filter(matches, tab, saved, query);
  const focus = rows.find((m) => m.id === id) || rows[0];
  return (
    <>
      <Header
        account={account}
        navigate={navigate}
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
                : "Real results · Scores may be delayed"}{" "}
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
        {account.error && <p role="alert">{account.error}</p>}
        {feed.warning && <p role="status">{feed.warning}</p>}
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
                    : !demo && !matches.length
                      ? "No recent results from this source. Try another sport or check back later."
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
