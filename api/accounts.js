import { sql } from "./db.js";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
const random = () => randomBytes(32).toString("hex");
const digest = (t) => createHash("sha256").update(t).digest("hex");
const lifetime = 604800;

export function accounts(path = "pitchside.sqlite") {
  if (!sql && (process.env.RENDER || process.env.NODE_ENV === "production"))
    throw Error("Set DATABASE_URL for durable accounts");
  const local = sql ? null : new DatabaseSync(path);
  async function query(statement, args = []) {
    if (sql) return sql.unsafe(statement, args);
    return local.prepare(statement.replace(/\$\d+/g, "?")).all(...args);
  }
  async function migrate() {
    await query(
      "CREATE TABLE IF NOT EXISTS ps_users (email TEXT PRIMARY KEY, salt TEXT NOT NULL, verifier TEXT NOT NULL, saved TEXT NOT NULL)",
    );
    await query(
      "CREATE TABLE IF NOT EXISTS ps_sessions (token TEXT PRIMARY KEY, email TEXT REFERENCES ps_users(email) ON DELETE CASCADE, expires BIGINT NOT NULL)",
    );
    await query("CREATE INDEX IF NOT EXISTS ps_expiry ON ps_sessions(expires)");
  }
  let ready;
  const limits = new Map();
  let busy = 0;
  return async function handle(req, res, action) {
    function reply(code, data) {
      res.writeHead(code, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    }
    const fail = (code, error) => reply(code, { error });
    try {
      if (!["GET", "POST"].includes(req.method))
        return fail(405, "Invalid method");
      if (
        req.method === "POST" &&
        req.headers["content-type"] !== "application/json"
      )
        return fail(415, "JSON required");
      if (!ready)
        ready = migrate().catch((e) => {
          ready = null;
          throw e;
        });
      await ready;
      const raw = req.headers.cookie?.match(
        /(?:^|; *)pitch_session=([a-f0-9]{64})/,
      )?.[1];
      const secure =
        process.env.RENDER ||
        process.env.NODE_ENV === "production" ||
        req.headers.origin?.startsWith("https:");
      const cookie = (token, age) =>
        res.setHeader(
          "Set-Cookie",
          "pitch_session=" +
            token +
            "; Path=/; Max-Age=" +
            age +
            "; HttpOnly; SameSite=Lax" +
            (secure ? "; Secure" : ""),
        );
      async function user() {
        if (!raw) return;
        return (
          await query(
            "SELECT u.email,u.saved FROM ps_users u JOIN ps_sessions s ON s.email=u.email WHERE s.token=$1 AND s.expires>$2",
            [digest(raw), Date.now()],
          )
        )[0];
      }
      const details = (u) => ({ email: u.email, saved: JSON.parse(u.saved) });
      if (req.method === "GET") {
        const u = await user();
        return reply(200, u ? details(u) : null);
      }
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 16384) return fail(413, "Request too large");
      }
      let data;
      try {
        data = JSON.parse(body);
      } catch {
        return fail(400, "Invalid request");
      }
      if (action === "logout") {
        if (raw)
          await query("DELETE FROM ps_sessions WHERE token=$1", [digest(raw)]);
        cookie("", 0);
        return reply(200, null);
      }
      if (action === "saved") {
        const u = await user();
        if (!u) return fail(401, "Sign in again");
        if (
          !Array.isArray(data?.saved) ||
          data.saved.length > 200 ||
          !data.saved.every(
            (id) => typeof id === "string" && /^[\w-]{1,80}$/.test(id),
          )
        )
          return fail(400, "Save up to 200 matches");
        await query("UPDATE ps_users SET saved=$1 WHERE email=$2", [
          JSON.stringify(data.saved),
          u.email,
        ]);
        return reply(200, { email: u.email, saved: data.saved });
      }
      if (!["login", "signup"].includes(action))
        return fail(404, "Unknown route");
      const email =
        typeof data?.email === "string" ? data.email.trim().toLowerCase() : "";
      const password = data?.password;
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.length > 254 ||
        typeof password !== "string" ||
        password.length < 12 ||
        password.length > 128
      )
        return fail(400, "Enter a valid email and 12–128 character password.");
      const ip =
        (process.env.RENDER &&
          req.headers["x-forwarded-for"]?.split(",").at(-1).trim()) ||
        req.socket.remoteAddress;
      for (const [k, v] of limits) if (v.until < Date.now()) limits.delete(k);
      const limit = limits.get(ip) || { count: 0, until: Date.now() + 300000 };
      limits.set(ip, limit);
      if (++limit.count > 20 || busy >= 4)
        return fail(429, "Too many requests. Please wait a few minutes.");
      busy++;
      try {
        let [u] = await query("SELECT * FROM ps_users WHERE email=$1", [email]);
        const salt = u?.salt || random();
        const hash = await derive(password, salt, 64, {
          N: 32768,
          r: 8,
          p: 3,
          maxmem: 67108864,
        });
        if (action === "signup") {
          const inserted = await query(
            "INSERT INTO ps_users(email,salt,verifier,saved) VALUES($1,$2,$3,$4) ON CONFLICT(email) DO NOTHING RETURNING email,saved",
            [email, salt, hash.toString("hex"), "[]"],
          );
          if (!inserted.length)
            return fail(409, "Unable to register. Try signing in.");
          u = inserted[0];
        } else if (!u || !timingSafeEqual(hash, Buffer.from(u.verifier, "hex")))
          return fail(401, "Incorrect email or password.");
        const token = random();
        await query("DELETE FROM ps_sessions WHERE expires<=$1 OR token=$2", [
          Date.now(),
          digest(raw || ""),
        ]);
        await query(
          "INSERT INTO ps_sessions(token,email,expires) VALUES($1,$2,$3)",
          [digest(token), email, Date.now() + lifetime * 1000],
        );
        cookie(token, lifetime);
        reply(200, details(u));
      } finally {
        busy--;
      }
    } catch {
      fail(503, "Account service unavailable. Please retry.");
    }
  };
}
