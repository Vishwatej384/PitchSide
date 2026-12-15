import postgres from "postgres";
export const sql = process.env.DATABASE_URL
  ? postgres(process.env.DATABASE_URL, {
      ssl: { rejectUnauthorized: true },
      max: 3,
      idle_timeout: 10,
      connect_timeout: 5,
      prepare: false,
    })
  : null;
export const db = {
  async init() {
    if (sql)
      await sql`CREATE TABLE IF NOT EXISTS pitchside_feed (id int PRIMARY KEY, payload jsonb NOT NULL)`;
  },
  async read() {
    if (sql)
      return (await sql`SELECT payload FROM pitchside_feed WHERE id=1`)[0]
        ?.payload;
  },
  async write(data) {
    if (sql)
      await sql`INSERT INTO pitchside_feed VALUES(1,${sql.json(data)}) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload`;
  },
};
