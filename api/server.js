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
const get = (mode) => (mode === "real" ? feeds.real : feeds.demo);
const server = createServer(handler(get));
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
