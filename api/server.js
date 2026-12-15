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
const routes = handler(get);
const assets = existsSync("web/dist/index.html")
  ? sirv("web/dist", { single: true, etag: true })
  : routes;
const server = createServer((req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  const path = req.url.split("?")[0];
  if (path.startsWith("/scorecard/")) {
    const card = cards.get(path.slice(11));
    res.writeHead(card ? 200 : 404, {
      "Content-Type": "application/json",
      "Cache-Control": card ? "private, max-age=3600" : "no-store",
    });
    return res.end(JSON.stringify(card || null));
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
schedule((data) => broadcast("real", (feeds.real = data)));
setInterval(
  () =>
    broadcast(
      "demo",
      (feeds.demo = { matches: [...demo.snapshot(), ...simulations()] }),
    ),
  2000,
);
server.listen(Number(process.env.PORT || 3001));
