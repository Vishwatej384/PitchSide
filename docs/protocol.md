# Feed protocol

GET /matches?mode=demo and GET /matches?mode=real return the current snapshot. Upgrade /live with the same query to WebSocket. Omitted mode selects real results. Use HTTPS and WSS in production.

Each frame replaces the previous snapshot. The matches array contains id, home, away, competition, status, score (home first), and events. Real results include start in UTC and may have null scores. The envelope may include updated in epoch milliseconds and warning text.

Demo matches add minute, cycle and icons. Negative minutes denote countdown. Each goal has minute, side (0 home or 1 away) and player. Compare scores by id within one cycle only. Treat the first frame as a baseline.

Real items identify sport, source and checked (epoch milliseconds). A date-only start is a calendar date. For ESPNcricinfo it is the report time. Latest means the feed gave a score without confirming match state. Cached means the state could be out of date. The wickets array follows the same side order as score.

GET /account/me returns the active email and saved IDs, or null. POST JSON to /account/signup or /account/login with email and password. POST /account/saved with a saved array to replace the watchlist. POST /account/logout with an empty object to revoke the session. Browser clients use the same origin and an HttpOnly cookie.
