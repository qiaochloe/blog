"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, ChevronDown, ChevronLeft, X } from "lucide-react";
import Question from "./Question";
import ReviewCard from "./ReviewCard";
import {
  Filter,
  Question as Data,
  ReviewStore,
  Status,
} from "./ReviewStore";
import { sections } from "./sections";
import Title from "./Title";

const pageSize = 15;
const field =
  "rounded-md border-0 bg-neutral-100 px-3 py-1 text-sm outline-none placeholder:text-neutral-400 focus:bg-neutral-200/70";

// A select with its own chevron, so the arrow has room from the border.
function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-w-0">
      <select
        aria-label={label}
        className={`${field} w-full appearance-none truncate pr-9`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
    </div>
  );
}

// The start of a question. The topic only fits on phones, where rows are wider.
function Row({
  question,
  open,
  onOpen,
}: {
  question: Data;
  open: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={open ? "true" : undefined}
      className={`block w-full px-2 py-3 text-left ${open ? "md:bg-neutral-100" : "hover:bg-neutral-50"}`}
      onClick={onOpen}
    >
      <span className="flex items-center gap-1.5">
        <ReviewCard.Tag card={question} plain />
        <span className="truncate text-xs text-neutral-600 md:hidden">
          {ReviewCard.title(question.topic)}
        </span>
        {question.answered && (
          <Check
            role="img"
            aria-label="Answered"
            className={`ml-auto size-4 shrink-0 ${sections.notes.text}`}
          />
        )}
      </span>
      <span className="mt-1.5 line-clamp-2 text-sm leading-snug">
        {question.question}
      </span>
    </button>
  );
}

// Every question, with the list on the left and the open question on the right.
// Phones show one or the other, like two screens. The address holds the open
// question and the date from the calendar.
export default function QuestionList({
  questions,
  today,
}: {
  questions: Data[];
  today: string;
}) {
  const store = useMemo(() => new ReviewStore(questions), [questions]);
  const params = useSearchParams();
  const [filter, setFilter] = useState<Omit<Filter, "date">>({
    note: "",
    topic: "",
    status: "",
    query: "",
  });
  const [limit, setLimit] = useState(pageSize);

  const day = params.get("date");
  const date = ReviewStore.isDate(day) ? day : null;
  const rows = store.filter({ ...filter, date });
  const picked = questions.find((q) => q.id === params.get("card"));
  // Wide screens always have something on the right.
  const shown = picked ?? rows[0];

  const change = (patch: Partial<Filter>) => {
    setFilter({ ...filter, ...patch });
    setLimit(pageSize);
  };

  // The address with one part changed.
  const address = (name: "card" | "date", value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(name, value);
    else next.delete(name);
    const query = next.toString();
    return query ? `?${query}` : window.location.pathname;
  };

  // How the current screen arrived on a phone. The browser's own back button
  // has no slide, since a swipe already moves the page.
  const [motion, setMotion] = useState<"forward" | "back" | null>(null);
  // Where the list was scrolled to when a question was opened.
  const place = useRef(0);
  // Whether the entry before this one in the history is the list.
  const opened = useRef(false);
  const leaving = useRef(false);

  const open = (id: string) => {
    if (!picked) place.current = window.scrollY;
    opened.current = !picked;
    setMotion("forward");
    window.history.pushState(null, "", address("card", id));
  };

  const close = () => {
    if (opened.current) {
      leaving.current = true;
      return window.history.back();
    }
    // Opened from a link, so there is no list to go back to.
    setMotion("back");
    window.history.replaceState(null, "", address("card", null));
  };

  useEffect(() => {
    const onPop = () => {
      setMotion(leaving.current ? "back" : null);
      leaving.current = false;
      opened.current = new URLSearchParams(window.location.search).has("card");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // On a phone, a question starts at the top and the list where it was left.
  const pickedId = picked?.id;
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia("(min-width: 48rem)").matches) return;
    window.scrollTo(0, pickedId ? 0 : place.current);
  }, [pickedId]);

  // Keeps an answered question open when the filter no longer matches it.
  const keep = (id: string) =>
    window.history.replaceState(null, "", address("card", id));

  const listScreen = picked
    ? "max-md:hidden"
    : motion === "back"
      ? "slide-back"
      : "";
  const questionScreen = !picked
    ? "max-md:hidden"
    : motion === "forward"
      ? "slide-forward"
      : "";

  return (
    <section className="content px-2 max-md:overflow-x-clip">
      <Title text="All questions" className={listScreen} />
      <div className={listScreen}>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <input
            type="search"
            className={`${field} min-w-0`}
            placeholder="Search"
            aria-label="Search"
            value={filter.query}
            onChange={(e) => change({ query: e.target.value })}
          />
          <Select
            label="Status"
            value={filter.status}
            onChange={(status) => change({ status: status as Status })}
          >
            <option value="">All</option>
            <option value="todo">To do</option>
            <option value="done">Done</option>
          </Select>
          <Select
            label="Note"
            value={filter.note}
            onChange={(note) => change({ note, topic: "" })}
          >
            <option value="">All notes</option>
            {store.notes().map((n) => (
              <option key={n}>{n}</option>
            ))}
          </Select>
          <Select
            label="Topic"
            value={filter.topic}
            onChange={(topic) => change({ topic })}
          >
            <option value="">All topics</option>
            {store.topics(filter.note).map((t) => (
              <option key={t} value={t}>
                {ReviewCard.title(t)}
              </option>
            ))}
          </Select>
        </div>

        {date && (
          <button
            type="button"
            className="mt-4 flex items-center gap-1 rounded-md bg-neutral-100 px-1.5 py-0.5 text-sm text-neutral-600 hover:bg-neutral-200"
            onClick={() =>
              window.history.replaceState(null, "", address("date", null))
            }
          >
            {date}
            <X className="size-3" />
          </button>
        )}
      </div>

      <div className="mt-3 md:grid md:grid-cols-[11.5rem_minmax(0,1fr)] md:items-start md:gap-x-6">
        {/* The list scrolls by itself, so it stays in reach of a long answer. */}
        <div
          className={`md:sticky md:top-8 md:max-h-[calc(100vh-4rem)] md:overflow-y-auto ${listScreen}`}
        >
          {rows.length === 0 && (
            <p className="py-3 text-sm text-neutral-600">No questions found.</p>
          )}

          <ul className="divide-y divide-neutral-200">
            {rows.slice(0, limit).map((q) => (
              <li key={q.id}>
                <Row
                  question={q}
                  open={q.id === shown?.id}
                  onOpen={() => open(q.id)}
                />
              </li>
            ))}
          </ul>

          {rows.length > limit && (
            <button
              type="button"
              className="px-2 py-3 text-sm text-neutral-600 hover:text-neutral-900"
              onClick={() => setLimit(limit + pageSize)}
            >
              Show more
            </button>
          )}
        </div>

        {shown && (
          <div className={`md:pt-3 ${questionScreen}`}>
            <button
              type="button"
              className="sticky top-0 z-10 mb-1 flex min-h-11 w-full items-center gap-1 bg-white text-neutral-600 hover:text-neutral-900 md:hidden"
              onClick={close}
            >
              <ChevronLeft className="-ml-1.5 size-5" />
              All questions
            </button>
            <Question
              key={shown.id}
              question={shown}
              date={
                shown.answered
                  ? ReviewStore.short(shown.answered, today)
                  : undefined
              }
              onSaved={() => keep(shown.id)}
            />
          </div>
        )}
      </div>
    </section>
  );
}
