import { WebSocketServer } from "ws";
import { allowed } from "./origin.js";
export function attach(server, get) {
  const sockets = new WebSocketServer({
    server,
    path: "/live",
    maxPayload: 1024,
    verifyClient: ({ origin }) => allowed(origin),
  });
  const heartbeat = setInterval(() => {
    for (const socket of sockets.clients) {
      if (socket.alive === false) socket.terminate();
      else {
        socket.alive = false;
        socket.ping();
      }
    }
  }, 30000);
  heartbeat.unref();
  server.on("close", () => clearInterval(heartbeat));
  sockets.on("connection", (socket, req) => {
    socket.on("error", () => socket.terminate());
    socket.on("pong", () => {
      socket.alive = true;
    });
    socket.mode =
      new URLSearchParams(req.url.split("?")[1]).get("mode") === "real"
        ? "real"
        : "demo";
    socket.send(JSON.stringify(get(socket.mode)));
  });
  return (mode, data) => {
    const frame = JSON.stringify(data);
    for (const client of sockets.clients)
      if (client.mode === mode && client.readyState === 1) {
        if (client.bufferedAmount > 65536) client.terminate();
        else client.send(frame);
      }
  };
}
