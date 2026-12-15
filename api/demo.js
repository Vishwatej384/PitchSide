import { records } from "./records.js";
import { flags } from "./teams.js";
import { tally } from "./score.js";
export class DemoProvider {
  snapshot(now = Date.now()) {
    return records.map(([home, away, year, offset, goals], index) => {
      const tick = Math.floor(now / 2000) + offset;
      const minute = ((((tick + 30) % 160) + 160) % 160) - 30;
      const events = goals
        .filter(([m]) => m <= minute)
        .map(([minute, side, player]) => ({ minute, side, player }));
      return {
        id: "demo-" + index,
        cycle: Math.floor((tick + 30) / 160),
        home,
        away,
        icons: [flags[home], flags[away]],
        competition: "World Cup " + year,
        minute,
        status: minute < 0 ? "Upcoming" : minute > 94 ? "Finished" : "Live",
        events,
        score: tally(events),
      };
    });
  }
}
