import React from "react";
const codes = {
  India: "IN",
  "Sri Lanka": "LK",
  Pakistan: "PK",
  Afghanistan: "AF",
  "South Africa": "ZA",
  Australia: "AU",
  "New Zealand": "NZ",
  Bangladesh: "BD",
  Zimbabwe: "ZW",
  Ireland: "IE",
  Nepal: "NP",
  England: "GB",
  Italy: "IT",
  Uganda: "UG",
  Indonesia: "ID",
  Cambodia: "KH",
  "United Arab Emirates": "AE",
  Kuwait: "KW",
  Gambia: "GM",
  Mali: "ML",
  Bhutan: "BT",
  Scotland: "GB",
  Netherlands: "NL",
  Canada: "CA",
};
function icon(name) {
  const code = codes[name.replace(/ Women.*| Under-.*/, "")];
  return (
    code &&
    String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)))
  );
}
export function Team({ match, side }) {
  const name = side ? match.away : match.home;
  return (
    <span className="team">
      <span
        className={match.icons?.[side] || icon(name) ? "badge flag" : "badge"}
        aria-hidden="true"
        style={{ "--tone": (name.charCodeAt(0) * 11 + name.length * 17) % 360 }}
      >
        {match.icons?.[side] || icon(name) || name.slice(0, 3).toUpperCase()}
      </span>
      {name}
    </span>
  );
}
