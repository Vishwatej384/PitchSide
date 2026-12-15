import { normalize } from "./normalize.js";
export class FootballProvider {
  async snapshot() {
    const token = process.env.FOOTBALL_TOKEN;
    if (!token) throw Error("Real scores require a server API key.");
    const response = await fetch("https://api.football-data.org/v4/matches", {
      headers: { "X-Auth-Token": token },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw Error("Provider unavailable");
    const data = await response.json();
    return { matches: data.matches.map(normalize), updated: Date.now() };
  }
}
