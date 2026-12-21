"use client";

import { useEffect, useRef, useState } from "react";
import ReviewCard from "./ReviewCard";
import ReviewHistory from "./ReviewHistory";
import { Card, ReviewStore } from "./ReviewStore";

const primary =
  "rounded-md bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-neutral-900";
const secondary =
  "rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100";

export default function Review({ cards }: { cards: Card[] }) {
  const [store] = useState(() => new ReviewStore(cards));
  const [ready, setReady] = useState(false);
  const [card, setCard] = useState<Card | null>(null);
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const refocus = useRef(false);

  // Grow the box to fit its text.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [answer, card]);

  // Moving on to a new question puts the cursor back in the box.
  useEffect(() => {
    if (refocus.current) box.current?.focus();
    refocus.current = false;
  }, [card]);

  const show = () => {
    setAnswer("");
    setSubmitted(false);
    setCard(store.next());
  };

  const next = () => {
    refocus.current = true;
    show();
  };

  // Reopening the page on a day already answered shows that question again.
  useEffect(() => {
    store.load();
    const last = store.lastOn(ReviewStore.today());
    if (last) {
      setCard(last.card);
      setAnswer(last.entry.answer ?? "");
      setSubmitted(true);
    } else {
      show();
    }
    setReady(true);
  }, []);

  const submit = () => {
    if (!card || submitted || !answer.trim()) return;
    store.record(card.id, ReviewStore.today(), answer.trim());
    setSubmitted(true);
    box.current?.blur();
  };

  // Cmd+Enter submits and Enter moves on.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!card) return;
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
      else if (e.key === "Enter" && submitted) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!ready) return null;

  return (
    <div>
      {!card && <p>You have seen every question.</p>}

      {card && (
        <div>
          <ReviewCard.Meta
            card={card}
            tone={ReviewCard.tone(store.notes(), card.note)}
          />
          <h2 className="mt-2 text-lg font-semibold leading-snug tracking-tight">
            {card.question}
          </h2>

          {!submitted && (
            <>
              <textarea
                ref={box}
                className="mt-4 w-full resize-none overflow-hidden rounded-md border border-neutral-300 bg-white p-3 text-sm leading-relaxed outline-none placeholder:text-neutral-400 focus:border-neutral-500"
                rows={2}
                placeholder="Write your answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
              <button
                className={`${primary} mt-3`}
                disabled={answer.trim() === ""}
                onClick={submit}
              >
                Submit
              </button>
            </>
          )}

          {submitted && (
            <>
              <div className="mt-4">
                <ReviewCard.Body card={card} response={answer} />
              </div>
              <button className={`${secondary} mt-4`} onClick={next}>
                Next
              </button>
            </>
          )}
        </div>
      )}

      {store.log.length > 0 && <ReviewHistory store={store} />}
    </div>
  );
}
