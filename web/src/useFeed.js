import { useEffect, useState } from "react";
import { changes } from "./goals";
const base =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:3001" : "http://localhost:3001");
export function useFeed(mode, notify) {
  const [feed, set] = useState({});
  useEffect(() => {
    let stopped = false,
      timer,
      socket,
      previous = [],
      delay = 1000;
    function receive(data, online) {
      if (stopped) return;
      changes(previous, data.matches).forEach(notify);
      previous = data.matches;
      set({ ...data, mode, online });
    }
    function connect() {
      socket = new WebSocket(
        base.replace(/^http/, "ws") + "/live?mode=" + mode,
      );
      socket.onmessage = (e) => {
        delay = 1000;
        receive(JSON.parse(e.data), true);
      };
      socket.onclose = () => {
        if (stopped) return;
        set((old) => ({ ...old, online: false }));
        const current = socket;
        fetch(base + "/matches?mode=" + mode)
          .then((r) => r.json())
          .then((d) => {
            if (current === socket && socket.readyState === 3)
              receive(d, false);
          })
          .catch(() => {});
        timer = setTimeout(connect, delay);
        delay = Math.min(15000, delay * 2);
      };
    }
    connect();
    return () => {
      stopped = true;
      clearTimeout(timer);
      socket.close();
    };
  }, [mode, notify]);
  return feed.mode === mode ? feed : { matches: [] };
}
