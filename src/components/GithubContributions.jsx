import { useEffect, useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import snapshot from "../github-contributions.json";

const account = "joshcolored";
const profileUrl = `https://github.com/${account}`;
const calendarUrl = `https://github-contributions-api.jogruber.de/v4/${account}`;
const lastYear = "last";
const firstYear = Math.min(...Object.keys(snapshot.years).map(Number));
const currentYear = new Date().getUTCFullYear();
const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index);
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const countFormat = new Intl.NumberFormat("en-US");
const snapshotDate = dateFormat.format(new Date(snapshot.contributions.at(-1).date));

const GithubContributions = () => {
  const [year, setYear] = useState(lastYear);
  const [liveCalendars, setLiveCalendars] = useState({});
  const [unavailableYear, setUnavailableYear] = useState(null);
  const liveDays = liveCalendars[year];
  const savedDays = year === lastYear ? snapshot.contributions : snapshot.years[year];
  const days = liveDays ?? savedDays ?? [];
  const unavailable = unavailableYear === year && !liveDays;

  useEffect(() => {
    if (liveDays) return;

    const controller = new AbortController();
    let mounted = true;
    const timeout = window.setTimeout(() => controller.abort(), 6500);

    const refreshCalendar = async () => {
      try {
        const response = await fetch(`${calendarUrl}?y=${year}`, { signal: controller.signal });
        if (!response.ok) throw new Error("GitHub calendar unavailable");

        const { contributions } = await response.json();
        const isComplete = Array.isArray(contributions) && contributions.length >= 365 && contributions.every((day) => (
          day && typeof day.date === "string" && Number.isFinite(Date.parse(day.date)) &&
          Number.isInteger(day.count) && day.count >= 0 &&
          Number.isInteger(day.level) && day.level >= 0 && day.level <= 4
        ));
        if (!isComplete || (year !== lastYear && (
          contributions[0].date !== `${year}-01-01` || contributions.at(-1).date !== `${year}-12-31`
        ))) {
          throw new Error("GitHub calendar is incomplete");
        }

        if (mounted) setLiveCalendars((calendars) => ({ ...calendars, [year]: contributions }));
      } catch {
        if (mounted) setUnavailableYear(year);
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
  }, [year, liveDays]);

  const startDate = days.length ? new Date(days[0].date) : null;
  const weekOffset = startDate?.getUTCDay() ?? 0;
  const total = days.reduce((sum, { count }) => sum + count, 0);
  const periodLabel = year === lastYear ? "the last year" : year;
  const totalLabel = `${countFormat.format(total)} ${total === 1 ? "contribution" : "contributions"} in ${periodLabel}`;

  return (
    <section id="github" className="section-rule" aria-labelledby="github-heading">
      <div className="section-shell">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h2 id="github-heading" className="pixel-title text-2xl">GitHub</h2>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <select
              aria-label="Contribution year"
              className="rounded-md border border-[var(--gray-300)] bg-[var(--background)] px-2 py-1.5 font-['Geist_Mono',ui-monospace,monospace] text-xs text-[var(--ink)]"
              value={year}
              onChange={(event) => {
                setUnavailableYear(null);
                setYear(event.target.value);
              }}
            >
              <option value={lastYear}>Last year</option>
              {years.map((option) => <option key={option}>{option}</option>)}
            </select>
            <a className="section-link" href={profileUrl}>
              @{account} <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
        {startDate && (
          <div
            className="contribution-grid mt-6"
            role="img"
            aria-label={`Contribution activity from ${dateFormat.format(startDate)} through ${dateFormat.format(new Date(days.at(-1).date))}.`}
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
        )}
        <p id="github-total" className="micro-label mt-5" role="status">
          {startDate ? totalLabel : unavailable
            ? `GitHub activity for ${periodLabel} is unavailable.`
            : `Loading GitHub activity for ${periodLabel}…`}
          {startDate && unavailable && <span className="normal-case tracking-normal"> · Saved snapshot from {snapshotDate}</span>}
        </p>
      </div>
    </section>
  );
};

export default GithubContributions;
