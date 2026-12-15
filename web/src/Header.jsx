import React from "react";
import { Radio } from "lucide-react";
export function Header({ demo, toggle, online, account, navigate }) {
  return (
    <header>
      <nav>
        <img src="/mark.svg" width="34" alt="" />
        PitchSide
        <small>
          <Radio size={16} />
          {online ? "Connected" : "Connecting"}
        </small>
        <button role="switch" aria-checked={demo} onClick={toggle}>
          Demo mode
          <i />
        </button>
        <div className="authlinks">
          {account.user ? (
            <button
              title={account.user.email}
              disabled={account.busy}
              onClick={() => account.run("logout", {})}
            >
              Log out
            </button>
          ) : (
            <>
              <button onClick={() => navigate("login")}>Log in</button>
              <button className="primary" onClick={() => navigate("signup")}>
                Sign up
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
