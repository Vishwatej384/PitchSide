# PitchSide

A football scoreboard built with React, Vite, Node 24 and WebSockets. Demo mode works without accounts, API keys or a database.

## Run locally

Run `npm ci`, then `npm start` and `npm run dev` in separate terminals. Open http://127.0.0.1:5173. Run `npm test` for the Node suite and `npm run build` for a static build.

Select a fixture to see its goals. Stars save fixtures in this browser. Turn on Goal alerts to get in-page updates and optionally allow desktop notifications. Keep the page open. Alerts follow match IDs across replay loops. Preferences stay on this device.

Each two seconds advances one football minute. Six World Cup matches loop every 320 seconds on a shared wall clock. The data in api/records.js is a manual transcription of historical goal sequences with synthetic offsets and a common end after minute 94. No video, breaks or exact stoppage-time simulation is included.

## Deploy for free

Use personal, noncommercial Vercel Hobby and free plans only. Keep paid upgrades and usage billing disabled. Free quotas can suspend service.

1. Create a Render Blueprint from this repository with render.yaml. Use the free instance. Set WEB_ORIGIN to the expected Vercel origin, then update it once the actual URL is known. Copy the Render HTTPS URL.
2. Import the root into Vercel Hobby. Set VITE_API_URL to that Render URL without a trailing slash and deploy. Only this setting belongs in the client. Changes require a rebuild.
3. Set Render WEB_ORIGIN to the exact Vercel HTTPS origin without a trailing slash. Separate additional trusted origins with commas, no spaces. Restart the service. Verify /health and the Connected indicator.
4. Optionally add the server secrets below in Render. Never commit .env files. The demo is the initial setting for new browsers.

Render free services can sleep after idle periods. The first request may take a minute or longer. The API worker pauses with the process. Reconnects back off to 15 seconds and try HTTP snapshots. Replays resume at the current wall-clock position. Missed notifications are not queued. A free monitor can GET /health for HTTP 200 and JSON status ok. This checks process availability only. Frequent probes can consume free hours or prevent sleep.
