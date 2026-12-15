import { History, useHistory } from "./History";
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
  const [tab, setTab] = useState("All");
  const [series, selectSeries] = useState("");
  const [mobile, open] = useState(false);
  const close = () => open(false);
  function set(next) {
    setTab(next);
    selectSeries("");
    select(null);
    close();
  }
  React.useEffect(() => {
    if (!mobile) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobile]);
  const [query, search] = useState("");
  const [id, select] = useState();
  const alerts = useAlerts();
  const feed = useFeed(demo ? "demo" : "real", alerts.notify);
  const matches = feed.matches.filter((m) => (m.sport || "Football") === sport);
  const current =
    ["Latest", "Live"].includes(tab) && !matches.some((m) => m.status === tab)
      ? "All"
      : tab;
  const tournaments = [
    ...new Set(
      matches.filter((m) => m.status === "Upcoming").map((m) => m.competition),
    ),
  ];
  const chosen =
    current === "Upcoming" && tournaments.includes(series) ? series : "";
  const history = useHistory({
    tab: current,
    sport,
    query,
    saved,
    demo,
    version: feed.matches[0]?.checked,
  });
  const items =
    current === "Saved"
      ? [
          ...matches,
          ...history.matches.filter(
            (old) => !matches.some((m) => m.id === old.id),
          ),
        ]
      : matches;
  const rows =
    current === "History"
      ? history.matches
      : filter(items, current, saved, query).filter(
          (m) => !chosen || chosen === m.competition,
        );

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
            <small className="eyebrow">
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </small>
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
              placeholder="Search teams, tours or venues"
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
        <Filters demo={demo} matches={matches} value={current} set={set} />
        {current === "History" && <History view={history} />}
        {["History", "Saved"].includes(current) && history.error && (
          <p role="alert">History unavailable. Try again shortly.</p>
        )}
        {current === "Upcoming" && !demo && (
          <div className="schedulebar">
            <div>
              <b>Upcoming matches</b>
              <small>
                Times shown in{" "}
                {Intl.DateTimeFormat()
                  .resolvedOptions()
                  .timeZone.replaceAll("_", " ")}
              </small>
            </div>
            <select
              aria-label="Filter schedule"
              value={chosen}
              onChange={(e) => {
                selectSeries(e.target.value);
                select(null);
              }}
            >
              <option value="">
                All {sport === "Cricket" ? "tours & series" : "competitions"}
              </option>
              {tournaments.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        )}
        <div className="grid">
          <div>
            {rows.map((m, index) => (
              <React.Fragment key={m.id}>
                {current === "Upcoming" &&
                  m.start &&
                  new Date(m.start).toDateString() !==
                    new Date(rows[index - 1]?.start).toDateString() && (
                    <h3 className="day">
                      {new Date(m.start).toLocaleDateString(undefined, {
                        weekday: "long",
                        month: "short",
                        day: "numeric",
                      })}
                    </h3>
                  )}
                <Row
                  key={m.id}
                  match={m}
                  active={focus === m}
                  select={() => {
                    select(m.id);
                    if (innerWidth < 800) open(true);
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
              </React.Fragment>
            ))}
            {!rows.length && (
              <p>
                {history.loading
                  ? "Searching history…"
                  : current === "History"
                    ? "No archived matches for these filters."
                    : feed.online === undefined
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
              key={focus.id}
              mobile={mobile}
              close={close}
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
