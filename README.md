# PitchSide

Follow recent results on a phone or computer. Real scores open by default. Each match shows its source and last check. Select a sport, search for a team, or use Finished for confirmed results. Switch on Demo mode for simulated finishes and historical football replays.

## Run locally

Use a current Node.js 24 release and Git. In a new terminal run

```sh
git clone https://github.com/Vishwatej384/PitchSide.git
cd PitchSide
npm ci
npm run play
```

Open http://127.0.0.1:5173 and keep the terminal running. If you already cloned, run `git pull --ff-only` from PitchSide, then `npm ci` and `npm run play`. Stop with Ctrl+C. The API uses port 3001. Local accounts use an ignored pitchside.sqlite file. No API key is required for the main feeds.

Run `npm test` for the suite. To check the production bundle, stop the dev server and run `npm run build` followed by `npm start`. Open http://127.0.0.1:3001.

## Publish a free public instance

1. Create a [Neon Free project](https://console.neon.tech/). Under Connect, enable pooling and copy the Postgres connection URL. Use a dedicated database with permission to create tables.
2. [Deploy the repository on Render](https://render.com/deploy?repo=https://github.com/Vishwatej384/PitchSide). Select the Free web service from render.yaml. Paste the connection URL in the secret DATABASE_URL field. Keep paid upgrades disabled. No worker, disk, separate frontend host or paid API is required.
3. Use the assigned HTTPS URL. Check /health, then /signup, save a match and sign in at /login from a second device. Share the HTTPS home page. Render sets RENDER_EXTERNAL_URL for the origin check. Add custom HTTPS origins to WEB_ORIGIN as a comma-separated list without trailing slashes if needed.

The same Render instance serves the UI, session endpoints, WebSocket and polling worker. This keeps browser cookies first-party across devices. A separate Vercel static deployment alone cannot provide login. Do not expose DATABASE_URL, FOOTBALL_TOKEN or Upstash secrets in client variables. The production server requires Postgres. Tables are created automatically. Passwords use salted scrypt. Session tokens are hashed in storage and expire after seven days. HTTPS cookies are Secure, HttpOnly and SameSite=Lax. Email ownership verification and password recovery are not implemented. Use a unique password.

Free hosting may suspend idle processes or limit usage. Initial load can take a minute or longer after sleep. Polling stops while asleep and resumes on wake. A free monitor can GET /health for process status. Frequent checks may consume free hours. The feed reconnects automatically. Notifications require an open page and stay local to the device. Guest stars stay local. Signed-in stars sync on login and reload. Saved completed matches are retrieved from the archive after leaving the current feed.

## Sources and limitations

- Football uses [ESPN](https://www.espn.com/soccer/scoreboard) Premier League and La Liga boards. Set FOOTBALL_TOKEN on the server to add [football-data.org](https://www.football-data.org/) daily scores, which may overlap. The free plan includes 12 competitions and delayed scores. The worker makes at most one request per minute under the 10/minute limit.
- Basketball uses the ESPN NBA board. Field hockey covers NCAA women's matches, which can be sparse out of season. Current boards refresh about every five minutes with two previous days checked periodically.
- Cricket uses the [ESPNcricinfo score feed](https://static.cricinfo.com/rss/livescores.xml) every three minutes. Latest is a score report with unconfirmed match status. Its date is the feed publication time. Finished results come from [Cricsheet](https://cricsheet.org/downloads/) under [Open Data Commons Attribution 1.0](https://opendatacommons.org/licenses/by/1-0/). PitchSide calculates totals and wickets from deliveries for up to 40 recently added two-innings games every six hours. Multi-innings matches and super overs are excluded.
- Availability and latency depend on the sources. ESPN endpoints are unofficial and may change. Check provider redistribution terms before public or commercial use. Missing data never triggers simulated scores. The separate Demo switch offers 30× historical World Cup football goal sequences and fictional cricket, basketball and hockey finishes.

## Storage and usage

Run one replica. A shared scheduler fetches data independently of viewer count. Each WebSocket update batches the whole board. Optional UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN enable a startup cache read and one write per poll batch. A 15-second gate caps normal single-process usage at 5,760 commands/day and failures trigger an hour cooldown. Restarts reset the gate. Neon stores the match history and one latest snapshot, and provides direct fallback reads. The account and session tables use the same TLS Postgres pool independently of Redis.

## Schedules and scorecards

Select **Cricket → Upcoming** to filter the [Cricbuzz international schedule](https://www.cricbuzz.com/cricket-schedule/upcoming-series/international) by tour. Match times use the browser time zone. Calendar links open a draft one-hour start reminder. Scheduled matches leave this list at kickoff. They only receive live status when a score provider confirms play. The Live filter hides when no selected-sport matches are marked live. ESPN boards check up to five days ahead. Schedule sources refresh about every three hours and fixtures can change.

Select **Cricket → Finished** and switch innings to see batting, bowling and extras calculated from Cricsheet. The server keeps detailed cards in memory, saves compressed copies to the archive and serves them on demand at /scorecard/{match-id}. They may be temporarily unavailable while the archive reloads after a cold start. Latest reports link to ESPNcricinfo. ESPN results include quarter totals, goals and team statistics where supplied. These public feeds require no paid API key, and availability is not guaranteed.

## Match history

Choose a sport and open **History**. Search by team, competition, venue or result. Use inclusive UTC calendar dates and browse 20 matches at a time. Saved matches and historical cricket scorecards remain available after the live feed rotates.

The scheduler upserts confirmed finished matches into ps_matches. Each provider ID has one row. A result correction updates that row. Demo games, live games, schedules and unconfirmed reports are excluded. There is no automatic expiration. SQLite uses history.sqlite locally. Production requires the Neon DATABASE_URL. The database initializes automatically on first use.

At startup the app checks ESPN for the previous seven days including a background catch-up after the first refresh. Cricket covers up to 40 recently added two-innings results from the weekly Cricsheet feed. Long idle periods, source outages and coverage limits may leave gaps. This is an accumulating archive, not a complete historical dataset. Monitor storage and compute in the Neon console, export backups and stay within the free allowance. Deleting the Neon project deletes the history.
