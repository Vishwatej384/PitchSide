import { historyStore } from "./history.js";
import { sql } from "./db.js";
import { cards } from "./scorecards.js";
import { existsSync } from "node:fs";
import sirv from "sirv";
import { accounts } from "./accounts.js";
import { allowed } from "./origin.js";
import { simulations } from "./sports.js";
import { createServer } from "node:http";
import { DemoProvider } from "./demo.js";
import { attach } from "./stream.js";
import { handler } from "./http.js";
import { schedule } from "./scheduler.js";
const demo = new DemoProvider();
const feeds = {
  demo: { matches: [...demo.snapshot(), ...simulations()] },
  real: { matches: [], warning: "Connecting to provider…" },
};
const get = (mode) => (mode === "demo" ? feeds.demo : feeds.real);
const auth = accounts();
const history = historyStore(sql);
const routes = handler(get);
const assets = existsSync("web/dist/index.html")
  ? sirv("web/dist", { single: true, etag: true })
  : routes;
const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  const path = req.url.split("?")[0];
  try {
    if (path === "/history") {
      const result = await history.list(
        Object.fromEntries(new URLSearchParams(req.url.slice(9))),
      );
      res.writeHead(200, {
        "Content-Type": "application/json",
        "Cache-Control": "private, no-store",
      });
      return res.end(JSON.stringify(result));
    }
    if (path.startsWith("/scorecard/")) {
      const id = path.slice(11);
      const card = cards.get(id) ?? (await history.card(id));
      res.writeHead(card ? 200 : 404, {
        "Content-Type": "application/json",
        "Cache-Control": card ? "private, max-age=3600" : "no-store",
      });
      return res.end(JSON.stringify(card || null));
    }
  } catch {
    res.writeHead(503, { "Content-Type": "application/json" });
    return res.end("null");
  }
  if (path.startsWith("/account/")) {
    if (!allowed(req.headers.origin)) {
      res.writeHead(403);
      return res.end();
    }
    return auth(req, res, path.slice(9));
  }
  if (path === "/health" || path === "/matches") return routes(req, res);
  assets(req, res);
});
const broadcast = attach(server, get);
schedule(
  (data) => broadcast("real", (feeds.real = data)),
  (matches) => history.record(matches, cards),
);
setInterval(
  () =>
    broadcast(
      "demo",
      (feeds.demo = { matches: [...demo.snapshot(), ...simulations()] }),
    ),
  2000,
);
server.listen(Number(process.env.PORT || 3001));
