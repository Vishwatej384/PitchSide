import { DatabaseSync } from "node:sqlite";
import { gzipSync, gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";

export function historyStore(pg, filename = "history.sqlite") {
  const local = pg ? null : new DatabaseSync(filename);
  async function query(statement, params = []) {
    if (pg) return pg.unsafe(statement, params);
    return local.prepare(statement.replace(/\$\d+/g, "?")).all(...params);
  }
  let ready;
  async function init() {
    await query(`CREATE TABLE IF NOT EXISTS ps_matches (
 id TEXT PRIMARY KEY, sport TEXT NOT NULL, played TEXT NOT NULL,
 search_text TEXT NOT NULL, summary TEXT NOT NULL, innings TEXT)`);
    await query(
      "CREATE INDEX IF NOT EXISTS ps_match_date ON ps_matches (sport,played DESC,id)",
    );
  }
  function connect() {
    return (ready ??= init().catch((e) => {
      ready = null;
      throw e;
    }));
  }
  const known = new Map();
  async function record(matches, cards = new Map()) {
    await connect();
    const pending = [];
    for (const m of matches) {
      if (
        m.status !== "Finished" ||
        !m.source ||
        !m.start ||
        m.id.startsWith("demo-")
      )
        continue;
      const { batch, checked, ...stable } = m;
      const detail = cards.get(m.id);
      const hash = createHash("sha256")
        .update(JSON.stringify([stable, detail]))
        .digest("hex");
      if (known.get(m.id) === hash) continue;
      const values = [
        m.id,
        m.sport || "Football",
        m.start,
        [m.home, m.away, m.competition, m.venue, m.detail]
          .join(" ")
          .toLowerCase(),
        JSON.stringify({ ...stable, checked }),
        detail ? gzipSync(JSON.stringify(detail)).toString("base64") : null,
      ];
      pending.push({ values, hash });
    }
    for (let i = 0; i < pending.length; i += 40) {
      const group = pending.slice(i, i + 40);
      let n = 0;
      const rows = group
        .map(({ values }) => "(" + values.map(() => "$" + ++n).join(",") + ")")
        .join(",");
      await query(
        `INSERT INTO ps_matches (id,sport,played,search_text,summary,innings) VALUES ${rows}
 ON CONFLICT(id) DO UPDATE SET played=excluded.played,search_text=excluded.search_text,
 summary=excluded.summary,innings=COALESCE(excluded.innings,ps_matches.innings)`,
        group.flatMap((g) => g.values),
      );
      for (const { values, hash } of group) known.set(values[0], hash);
    }
    if (known.size > 2000) known.clear();
  }
  async function list({
    sport = "Football",
    q = "",
    from = "",
    to = "",
    page = "0",
    ids = "",
  } = {}) {
    await connect();
    const args = [sport];
    let condition = "sport=$1";
    function add(value) {
      args.push(value);
      return "$" + args.length;
    }
    if (q.trim())
      condition +=
        " AND " +
        (pg ? "strpos" : "instr") +
        "(search_text," +
        add(q.trim().toLowerCase().slice(0, 120)) +
        ")>0";
    for (const [day, op] of [
      [from, ">="],
      [to, "<="],
    ])
      if (/^\d{4}-\d\d-\d\d$/.test(day))
        condition += " AND substr(played,1,10)" + op + add(day);
    if (ids)
      condition +=
        " AND id IN (" + ids.split(",").slice(0, 200).map(add).join(",") + ")";
    const size = ids ? 200 : 20;
    const offset =
      Math.min(100000, Math.max(0, parseInt(page, 10) || 0)) * size;
    const rows = await query(
      "SELECT summary FROM ps_matches WHERE " +
        condition +
        " ORDER BY played DESC,id LIMIT " +
        (size + 1) +
        " OFFSET " +
        offset,
      args,
    );
    return {
      matches: rows.slice(0, size).map((row) => JSON.parse(row.summary)),
      more: rows.length > size,
    };
  }
  async function card(id) {
    await connect();
    const [row] = await query("SELECT innings FROM ps_matches WHERE id=$1", [
      id,
    ]);
    return row?.innings
      ? JSON.parse(gunzipSync(Buffer.from(row.innings, "base64")))
      : null;
  }
  return { record, list, card, close: () => local?.close() };
}
