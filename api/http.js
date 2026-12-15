import { allowed } from "./origin.js";
export function handler(get) {
  return (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Vary", "Origin");
    const origin = req.headers.origin;
    if (!allowed(origin)) {
      res.writeHead(403);
      return res.end("{}");
    }
    if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
    let url;
    try {
      url = new URL(req.url, "http://api");
    } catch {
      res.writeHead(400);
      return res.end("{}");
    }
    if (url.pathname === "/health")
      return res.end(
        JSON.stringify({ status: "ok", uptime: process.uptime() }),
      );
    if (url.pathname === "/matches")
      return res.end(JSON.stringify(get(url.searchParams.get("mode"))));
    res.writeHead(404);
    res.end("{}");
  };
}
