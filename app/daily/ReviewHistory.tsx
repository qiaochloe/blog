"use client";

import { useMemo, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import ReviewCard from "./ReviewCard";
import { Card, Entry, Filter, ReviewStore } from "./ReviewStore";

const pageSize = 15;
const field =
  "rounded-md border-0 bg-neutral-100 px-3 py-1 text-sm outline-none placeholder:text-neutral-400 focus:bg-neutral-200/70";

// A select with its own chevron, so the arrow has room from the border.
function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        className={`${field} appearance-none pr-9`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
    </div>
  );
}

// Clicking the row toggles it, unless the click ends a text selection.
function HistoryItem({
  entry,
  card,
  today,
}: {
  entry: Entry;
  card: Card;
  today: string;
}) {
  const [open, setOpen] = useState(false);

  const toggle = () => {
    if (window.getSelection()?.toString()) return;
    setOpen(!open);
  };

  return (
    <div className="cursor-pointer py-3" aria-expanded={open} onClick={toggle}>
      <div>
        <ReviewCard.Meta
          card={card}
          date={ReviewStore.short(entry.date, today)}
        />
        <p className={`mt-1.5 leading-snug ${open ? "" : "line-clamp-2"}`}>
          {card.question}
        </p>
        {open && (
          <div className="mt-3">
            <ReviewCard.Body card={card} response={entry.answer} />
          </div>
        )}
      </div>
    </div>
  );
}

// Past questions, filtered by course, topic, date and text.
export default function ReviewHistory({
  cards,
  log,
  date,
  today,
}: {
  cards: Card[];
  log: Entry[];
  date: string | null;
  today: string;
}) {
  const store = useMemo(() => new ReviewStore(cards, log), [cards, log]);
  const [filter, setFilter] = useState<Filter>({
    note: "",
    topic: "",
    date,
    query: "",
  });
  const [limit, setLimit] = useState(pageSize);

  const change = (patch: Partial<Filter>) => {
    setFilter({ ...filter, ...patch });
    setLimit(pageSize);
  };

  const notes = store.notes();
  const rows = store.filter(filter);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          className={`${field} min-w-0 flex-1 basis-40`}
          placeholder="Search"
          value={filter.query}
          onChange={(e) => change({ query: e.target.value })}
        />
        <Select
          value={filter.note}
          onChange={(note) => change({ note, topic: "" })}
        >
          <option value="">All notes</option>
          {notes.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </Select>
        <Select value={filter.topic} onChange={(topic) => change({ topic })}>
          <option value="">All topics</option>
          {store.topics(filter.note).map((t) => (
            <option key={t} value={t}>
              {ReviewCard.title(t)}
            </option>
          ))}
        </Select>
      </div>

      {filter.date && (
        <button
          type="button"
          className="mt-4 flex items-center gap-1 rounded-md bg-neutral-100 px-1.5 py-0.5 text-sm text-neutral-600 hover:bg-neutral-200"
          onClick={() => change({ date: null })}
        >
          {filter.date}
          <X className="size-3" />
        </button>
      )}

      {filter.date && store.on(filter.date).length === 0 && (
        <p className="mt-4 text-sm text-neutral-600">No questions that day.</p>
      )}

      <ul className="mt-2 divide-y divide-neutral-200">
        {rows.slice(0, limit).map(({ entry, card }) => (
          <li key={`${entry.date}-${entry.cardId}`}>
            <HistoryItem entry={entry} card={card} today={today} />
          </li>
        ))}
      </ul>

      {rows.length > limit && (
        <button
          type="button"
          className="mt-3 text-sm text-neutral-600 hover:text-neutral-900"
          onClick={() => setLimit(limit + pageSize)}
        >
          Show more
        </button>
      )}
    </div>
  );
}
