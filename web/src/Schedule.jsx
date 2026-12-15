import React from "react";
import { CalendarDays, MapPin } from "lucide-react";
export function Schedule({ match: m }) {
  const date = new Date(m.start);
  const format = (d) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const title = m.home + " vs " + m.away + " · " + m.competition;
  const link = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: format(date) + "/" + format(new Date(+date + 3600000)),
    location: m.venue || "",
    details:
      "Start reminder only. Check the match duration and time with " +
      m.source +
      ".",
  });
  return (
    <section className="fixture">
      <h3>
        <CalendarDays size={19} />
        Match schedule
      </h3>
      <h4>
        {date.toLocaleDateString(undefined, {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </h4>
      <p>
        {date.toLocaleTimeString(undefined, {
          hour: "numeric",
          minute: "2-digit",
          timeZoneName: "short",
        })}{" "}
        · Your local time
      </p>
      {m.venue && (
        <p>
          <MapPin size={16} /> {m.venue}
        </p>
      )}
      <a
        className="external"
        href={"https://calendar.google.com/calendar/render?" + link}
        target="_blank"
        rel="noreferrer"
      >
        Add start reminder to Google Calendar ↗
      </a>
      {m.source === "Cricbuzz" && (
        <a
          className="external"
          href="https://www.cricbuzz.com/cricket-schedule/upcoming-series/international"
          target="_blank"
          rel="noreferrer"
        >
          Check international fixtures ↗
        </a>
      )}
      <small>
        Source · {m.source} · Checked {new Date(m.checked).toLocaleString()}
      </small>
    </section>
  );
}
