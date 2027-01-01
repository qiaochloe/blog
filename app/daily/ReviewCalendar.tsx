"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ActiveDays } from "./ActiveDays";
import { ReviewStore } from "./ReviewStore";

// The square for 0 to 3 things done.
const shades = [
  "bg-neutral-100",
  "bg-sap-green-200",
  "bg-sap-green-400",
  "bg-sap-green-600",
];
const weekdayLabels: Record<number, string> = { 1: "Mon", 3: "Wed", 5: "Fri" };

// One square per day, one column per week, like a contribution graph. Doing more
// in a day makes it darker, and an active day links to its questions.
export default function ReviewCalendar({
  counts,
  today,
}: {
  counts: Record<string, number>;
  today: string;
}) {
  const days = new ActiveDays(counts);
  const years = days.years(today);
  const [year, setYear] = useState(years[0]);
  const [tip, setTip] = useState<string | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  const { columns, labels } = days.calendar(year);

  const showTip = (text: string, e: React.MouseEvent) => {
    setTip(text);
    moveTip(e);
  };

  const moveTip = (e: React.MouseEvent) => {
    const el = tipRef.current;
    if (!el) return;
    el.style.left = `${Math.min(e.clientX + 12, window.innerWidth - 150)}px`;
    el.style.top = `${e.clientY + 12}px`;
  };

  return (
    <div className="my-4">
      {years.length > 1 && (
        <div className="mb-2 flex justify-end gap-1">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYear(y)}
              aria-pressed={y === year}
              className={
                y === year
                  ? "rounded-md px-1.5 py-0.5 text-sm font-semibold text-sap-green-800 bg-sap-green-100"
                  : "rounded-md px-1.5 py-0.5 text-sm text-neutral-500 hover:text-neutral-900"
              }
            >
              {y}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <div className="flex gap-[2px]">
          <div className="w-7 shrink-0" />
          {labels.map((label, i) => (
            <span
              key={i}
              className="min-w-0 flex-1 whitespace-nowrap text-[10px] font-medium leading-[12px] text-neutral-400"
            >
              {label ?? ""}
            </span>
          ))}
        </div>
        <div className="flex gap-[2px]">
          <div className="flex w-7 shrink-0 flex-col items-end gap-[2px] pr-1 text-[10px] font-medium leading-[13px] text-neutral-400">
            {[0, 1, 2, 3, 4, 5, 6].map((r) => (
              <span key={r} className="h-[13px]">
                {weekdayLabels[r] ?? ""}
              </span>
            ))}
          </div>
          {columns.map((column, i) => (
            <div key={i} className="flex flex-1 flex-col gap-[2px]">
              {column.map((day, r) => {
                if (!day.date)
                  return <div key={r} className="h-[13px] w-full" />;
                const name = ReviewStore.short(day.date, today);
                const text = day.count
                  ? `${name}, ${day.count} of 3 done`
                  : name;
                const cls = `h-[13px] w-full rounded-[1px] ${shades[day.count]} ${
                  day.date === today ? "ring-1 ring-neutral-400" : ""
                }`;
                if (day.count) {
                  return (
                    <Link
                      key={r}
                      href={`/daily/questions?date=${day.date}`}
                      prefetch={false}
                      aria-label={text}
                      onMouseEnter={(e) => showTip(text, e)}
                      onMouseMove={moveTip}
                      onMouseLeave={() => setTip(null)}
                      className={`${cls} block hover:ring-1 hover:ring-neutral-400`}
                    />
                  );
                }
                return (
                  <div
                    key={r}
                    aria-label={text}
                    onMouseEnter={(e) => showTip(text, e)}
                    onMouseMove={moveTip}
                    onMouseLeave={() => setTip(null)}
                    className={cls}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {tip && (
        <div
          ref={tipRef}
          role="tooltip"
          className="pointer-events-none fixed z-50 whitespace-nowrap rounded-md bg-neutral-900/90 px-2 py-1 text-xs text-white"
        >
          {tip}
        </div>
      )}
    </div>
  );
}
