import { createServer } from "vite";
import "./api/server.js";
const site = await createServer({
  root: "web",
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
});
await site.listen();
site.printUrls();
