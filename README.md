# PitchSide

A multi-sport scoreboard built with React, Vite, Node 24 and WebSockets. Demo mode works without accounts, API keys or a database.

## Run locally

Install Node.js 24 and Git, then run the following in a terminal.

```sh
git clone https://github.com/Vishwatej384/PitchSide.git
cd PitchSide
npm ci
npm run play
```

For an existing checkout, run `git pull --ff-only` instead of cloning. Leave the terminal open. Press Ctrl+C to stop the site and API. For separate processes use `npm start` and `npm run dev` in two terminals.

In Demo mode, choose Football for historical replays or Cricket, Basketball and Field hockey for simulated finishes. Cricket starts with 18 balls remaining. The second team is chasing. Scores show runs/wickets. The digit after the decimal counts balls in the current over. Enable alerts for boundaries and wickets, basketball points or goals. These simulations are fictional and make no external requests. Turning off Demo mode selects real football only.
 Open http://127.0.0.1:5173. Run `npm test` for the Node suite and `npm run build` for a static build.

Select a fixture to see its goals. Stars save fixtures in this browser. Turn on Goal alerts to get in-page updates and optionally allow desktop notifications. Keep the page open. Alerts follow match IDs across replay loops. Preferences stay on this device.

In football replays, every two seconds advances one football minute. Six World Cup matches loop every 320 seconds on a shared wall clock. The data in api/records.js is a manual transcription of historical goal sequences with synthetic offsets and a common end after minute 94. No video, breaks or exact stoppage-time simulation is included.

## Deploy for free

Use personal, noncommercial Vercel Hobby and free plans only. Keep paid upgrades and usage billing disabled. Free quotas can suspend service.

1. Create a Render Blueprint from this repository with render.yaml. Use the free instance. Set WEB_ORIGIN to the expected Vercel origin, then update it once the actual URL is known. Copy the Render HTTPS URL.
2. Import the root into Vercel Hobby. Set VITE_API_URL to that Render URL without a trailing slash and deploy. Only this setting belongs in the client. Changes require a rebuild.
3. Set Render WEB_ORIGIN to the exact Vercel HTTPS origin without a trailing slash. Separate additional trusted origins with commas, no spaces. Restart the service. Verify /health and the Connected indicator.
4. Optionally add the server secrets below in Render. Never commit .env files. The demo is the initial setting for new browsers.

Render free services can sleep after idle periods. The first request may take a minute or longer. The API worker pauses with the process. Reconnects back off to 15 seconds and try HTTP snapshots. Replays resume at the current wall-clock position. Missed notifications are not queued. A free monitor can GET /health for HTTP 200 and JSON status ok. This checks process availability only. Frequent probes can consume free hours or prevent sleep.

## Optional real data

Copy .env.example to .env locally. Set FOOTBALL_TOKEN to a football-data.org free API token. The free plan has delayed scores, 12 competitions and a 10 requests/minute limit. One worker requests today's UTC matches once per minute across available competitions. No per-viewer provider calls. The real view labels delayed data and shows the last successful update. Scorer details are demo-only.

Set DATABASE_URL to a Neon Free pooled Postgres URL with TLS and table creation rights. The server creates pitchside_feed and upserts one latest snapshot. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from Upstash Free. Both storage services are optional.

The single process fans out one JSON batch per feed update through an in-memory publisher. No Redis subscriptions, polling from clients to Redis or demo storage writes. The normal Redis load is one startup GET and at most 1,440 SETs/day. A 15-second command gate limits a continuously running process to 5,760/day. Repeated restarts reset that gate. Failures open a one-hour cooldown and restore reads fall back to Neon. Live snapshots remain in memory. Run one replica only.
