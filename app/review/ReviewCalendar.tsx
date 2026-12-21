"use client";

import { useRef, useState } from "react";
import { ReviewStore } from "./ReviewStore";

const weekdayLabels: Record<number, string> = { 1: "Mon", 3: "Wed", 5: "Fri" };

// One square per day, one column per week, like a contribution graph.
export default function ReviewCalendar({
  store,
  selected,
  onSelect,
}: {
  store: ReviewStore;
  selected: string | null;
  onSelect: (date: string) => void;
}) {
  const today = ReviewStore.today();
  const years = store.years(today);
  const [year, setYear] = useState(years[0]);
  const [tip, setTip] = useState<string | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  const { columns, labels } = store.calendar(year);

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
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-sm text-neutral-600">
          <span className="font-semibold text-neutral-900">
            {store.daysActive(year)}
          </span>{" "}
          days in {year}
        </span>
        {years.length > 1 && (
          <div className="flex gap-1">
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
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex gap-[2px]">
          <div className="w-7 shrink-0" />
          {labels.map((label, i) => (
            <span
              key={i}
              className="flex-1 whitespace-nowrap text-[10px] font-medium leading-[12px] text-neutral-400"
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
                const text = day.date;
                const cls = `h-[13px] w-full rounded-[1px] ${
                  day.done ? "bg-sap-green-500" : "bg-neutral-100"
                }`;
                if (day.done) {
                  return (
                    <button
                      key={r}
                      type="button"
                      aria-label={text}
                      aria-pressed={selected === day.date}
                      onClick={() => onSelect(day.date!)}
                      onMouseEnter={(e) => showTip(text, e)}
                      onMouseMove={moveTip}
                      onMouseLeave={() => setTip(null)}
                      className={`${cls} ${
                        selected === day.date
                          ? "ring-1 ring-neutral-900"
                          : "hover:ring-1 hover:ring-neutral-400"
                      }`}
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
