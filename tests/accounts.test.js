import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { accounts } from "../api/accounts.js";
import { sql } from "../api/db.js";

test("Sign up, isolate saved matches, revoke sessions and restore after login", async (t) => {
  const auth = accounts(":memory:");
  const server = createServer((req, res) => auth(req, res, req.url.slice(1)));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const credentials = {
    email: randomUUID() + "@example.org",
    password: randomUUID(),
  };
  t.after(async () => {
    server.close();
    if (sql) {
      await sql`DELETE FROM ps_users WHERE email=${credentials.email}`;
      await sql.end();
    }
  });
  const call = (action, data, cookie = "") =>
    fetch("http://127.0.0.1:" + server.address().port + "/" + action, {
      method: data ? "POST" : "GET",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json", cookie },
    });
  const signup = await call("signup", credentials);
  assert.equal(signup.status, 200);
  const cookie = signup.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  const token = cookie.split(";")[0];
  assert.equal((await call("signup", credentials)).status, 409);
  assert.equal((await call("saved", { saved: ["abc"] })).status, 401);
  assert.equal((await call("saved", { saved: ["abc"] }, token)).status, 200);
  assert.equal((await call("logout", {}, token)).status, 200);
  assert.equal(await (await call("me", undefined, token)).json(), null);
  assert.equal(
    (await call("login", { ...credentials, password: "wrong-password" }))
      .status,
    401,
  );
  const login = await call("login", credentials);
  assert.deepEqual((await login.json()).saved, ["abc"]);
});
