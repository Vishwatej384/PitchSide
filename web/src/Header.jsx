import React from "react";
import { Radio } from "lucide-react";
export function Header({ demo, toggle, online }) {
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
      </nav>
    </header>
  );
}
