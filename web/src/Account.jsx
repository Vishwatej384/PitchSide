import React, { useState, useEffect } from "react";
async function request(path, value) {
  const r = await fetch(
    "/account/" + path,
    value
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(value),
        }
      : {},
  );
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("Account service unavailable.");
  const result = await r.json();
  if (!r.ok) throw Error(result.error);
  return result;
}
export function useAccount() {
  const [user, set] = useState(null),
    [error, warn] = useState(""),
    [busy, lock] = useState(true);
  async function run(path, value) {
    lock(true);
    warn("");
    try {
      const next = await request(path, value);
      set(next);
      return true;
    } catch (e) {
      warn(e.message);
      return false;
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    run("me");
  }, []);
  return { user, error, busy, run, warn };
}
export function Account({ account, page, navigate }) {
  const signup = page === "signup";
  const title = signup ? "Create account" : "Log in";
  async function submit(e) {
    e.preventDefault();
    if (
      await account.run(page, Object.fromEntries(new FormData(e.currentTarget)))
    )
      navigate("");
  }
  return (
    <main className="account">
      <button onClick={() => navigate("")}>← Match centre</button>
      <form onSubmit={submit}>
        <img width="46" src="/mark.svg" alt="PitchSide" />
        <h1>{title}</h1>
        <p>Access your saved matches on any device.</p>
        <label>
          Email
          <input
            required
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
          />
        </label>
        <label>
          Password
          <input
            required
            name="password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            minLength={12}
            maxLength={128}
          />
        </label>
        <small>Use 12–128 characters.</small>
        {account.error && <p role="alert">{account.error}</p>}
        <button className="primary" disabled={account.busy}>
          {account.busy ? "Please wait…" : title}
        </button>
        <button
          type="button"
          onClick={() => navigate(signup ? "login" : "signup")}
        >
          {signup ? "Already registered? Log in" : "New to PitchSide? Sign up"}
        </button>
      </form>
    </main>
  );
}
