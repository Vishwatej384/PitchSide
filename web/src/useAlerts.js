import { scoreline } from "./format.js";
import { useState, useRef, useCallback, useEffect } from "react";
import { useStored } from "./useStored";
export function useAlerts() {
  const [ids, set] = useStored("alerts", []);
  const ref = useRef(ids);
  ref.current = ids;
  const [toast, show] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => show(""), 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  const notify = useCallback((m) => {
    if (!ref.current.includes(m.id)) return;
    const message =
      (m.sport ? m.sport + " · " : "Goal! ") +
      m.home +
      " " +
      scoreline(m) +
      " " +
      m.away;
    show(message);
    try {
      if (Notification.permission === "granted") new Notification(message);
    } catch {}
  }, []);
  function toggle(id) {
    if (ids.includes(id)) set(ids.filter((i) => i !== id));
    else {
      set([...ids, id]);
      if (window.Notification?.permission === "default")
        Notification.requestPermission().catch(() => {});
    }
  }
  return { ids, toggle, notify, toast };
}
