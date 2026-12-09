import { useEffect, useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import snapshot from "../github-contributions.json";

const account = "joshcolored";
const profileUrl = `https://github.com/${account}`;
const calendarUrl = `https://github-contributions-api.jogruber.de/v4/${account}?y=last`;
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const countFormat = new Intl.NumberFormat("en-US");

const GithubContributions = () => {
  const [days, setDays] = useState(snapshot.contributions);
  const [usingSnapshot, setUsingSnapshot] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;
    const timeout = window.setTimeout(() => controller.abort(), 6500);

    const refreshCalendar = async () => {
      try {
        const response = await fetch(calendarUrl, { signal: controller.signal });
        if (!response.ok) throw new Error("GitHub calendar unavailable");

        const { contributions } = await response.json();
        const isComplete = Array.isArray(contributions) && contributions.length >= 365 && contributions.every((day) => (
          day && typeof day.date === "string" && Number.isFinite(Date.parse(day.date)) &&
          Number.isInteger(day.count) && day.count >= 0 &&
          Number.isInteger(day.level) && day.level >= 0 && day.level <= 4
        ));
        if (!isComplete) {
          throw new Error("GitHub calendar is incomplete");
        }

        if (mounted) setDays(contributions);
      } catch {
        if (mounted) setUsingSnapshot(true);
      } finally {
        window.clearTimeout(timeout);
      }
    };

    refreshCalendar();
    return () => {
      mounted = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const startDate = new Date(days[0].date);
  const weekOffset = startDate.getUTCDay();
  const total = days.reduce((sum, { count }) => sum + count, 0);
  const totalLabel = `${countFormat.format(total)} ${total === 1 ? "contribution" : "contributions"} in the last year`;
  const lastDate = dateFormat.format(new Date(days[days.length - 1].date));

  return (
    <section id="github" className="section-rule" aria-labelledby="github-heading">
      <div className="section-shell">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h2 id="github-heading" className="pixel-title text-2xl">GitHub</h2>
          <a className="section-link" href={profileUrl}>
            @{account} <FiArrowUpRight aria-hidden="true" />
          </a>
        </div>
        <div
          className="contribution-grid mt-6"
          role="img"
          aria-label={`Contribution activity from ${dateFormat.format(startDate)} through ${lastDate}.`}
          aria-describedby="github-total"
        >
          {days.map(({ date, count, level }, index) => {
            const cell = weekOffset + index;
            return (
              <span
                key={date}
                className="contribution-day"
                data-level={level}
                title={`${countFormat.format(count)} ${count === 1 ? "contribution" : "contributions"} on ${dateFormat.format(new Date(date))}`}
                style={{ gridColumn: Math.floor(cell / 7) + 1, gridRow: (cell % 7) + 1 }}
              />
            );
          })}
        </div>
        <p id="github-total" className="micro-label mt-5">
          {totalLabel}
          {usingSnapshot && <span className="normal-case tracking-normal"> · Snapshot through {lastDate}</span>}
        </p>
      </div>
    </section>
  );
};

export default GithubContributions;
