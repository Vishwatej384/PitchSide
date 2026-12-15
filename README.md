# PitchSide

A football scoreboard built with React, Vite, Node 24 and WebSockets. Demo mode works without accounts, API keys or a database.

## Run locally

Run `npm ci`, then `npm start` and `npm run dev` in separate terminals. Open http://127.0.0.1:5173. Run `npm test` for the Node suite and `npm run build` for a static build.

Select a fixture to see its goals. Stars save fixtures in this browser. Turn on Goal alerts to get in-page updates and optionally allow desktop notifications. Keep the page open. Alerts follow match IDs across replay loops. Preferences stay on this device.

Each two seconds advances one football minute. Six World Cup matches loop every 320 seconds on a shared wall clock. The data in api/records.js is a manual transcription of historical goal sequences with synthetic offsets and a common end after minute 94. No video, breaks or exact stoppage-time simulation is included.
