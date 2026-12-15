# Feed protocol

GET /matches?mode=demo and GET /matches?mode=real return the current snapshot. Upgrade /live with the same query to WebSocket. Omitted mode selects demo. Use HTTPS and WSS in production.

Each frame replaces the previous snapshot. The matches array contains id, home, away, competition, status, score (home first), and events. Real results include start in UTC and may have null scores. The envelope may include updated in epoch milliseconds and warning text.

Demo matches add minute, cycle and icons. Negative minutes denote countdown. Each goal has minute, side (0 home or 1 away) and player. Compare scores by id within one cycle only. Treat the first frame as a baseline.
