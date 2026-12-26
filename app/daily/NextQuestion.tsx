"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Button from "app/components/Button";
import TextBox from "app/components/TextBox";
import ReviewCard from "./ReviewCard";
import { Card } from "./ReviewStore";
import { ReviewUser } from "./ReviewUser";

// The daily question, then extras. Saving an answer loads the one after it, but
// the answered one stays until the button is pressed. The last one has no button.
export default function NextQuestion({
  card,
  onSaved,
}: {
  card: Card | null;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [answered, setAnswered] = useState<Card | null>(null);
  // Moving on to a new question puts the cursor in the box.
  const [moved, setMoved] = useState(false);
  const [loading, startLoading] = useTransition();
  const refresh = () => startLoading(() => router.refresh());

  const saved = () => {
    setAnswered(card);
    onSaved?.();
    refresh();
  };

  const next = () => {
    if (loading || !card) return;
    // The one after did not load, so try again.
    if (answered?.id === card.id) return refresh();
    setMoved(true);
    setAnswered(null);
  };

  const shown = answered ?? card;
  if (!shown) return null;
  return (
    <Question
      key={shown.id}
      card={shown}
      focus={moved}
      loading={loading}
      last={card === null}
      onSaved={saved}
      onNext={next}
    />
  );
}

function Question({
  card,
  focus,
  loading,
  last,
  onSaved,
  onNext,
}: {
  card: Card;
  focus: boolean;
  loading: boolean;
  last: boolean;
  onSaved: () => void;
  onNext: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);

  // Grow the box to fit its text.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [answer]);

  const submit = async () => {
    if (busy || submitted || !answer.trim()) return;
    setBusy(true);
    const saved = await ReviewUser.answer(card.id, answer.trim());
    setBusy(false);
    setFailed(!saved);
    setSubmitted(saved);
    if (saved) onSaved();
  };

  // Cmd+Enter submits and Enter moves on, unless a link or button has the
  // focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      if (e.metaKey || e.ctrlKey) return void submit();
      if (!submitted || (e.target as Element).closest("a, button")) return;
      e.preventDefault();
      onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div>
      <ReviewCard.Meta card={card} />
      <h2 className="mt-2 whitespace-pre-wrap text-lg font-semibold leading-snug tracking-tight">
        {card.question}
      </h2>

      {!submitted && (
        <div className="mt-4">
          <TextBox.Form
            tall
            action="Submit"
            ready={answer.trim() !== ""}
            error={failed ? "Could not save. Try again." : null}
            onSubmit={submit}
          >
            <textarea
              ref={box}
              className={`${TextBox.input} overflow-hidden`}
              rows={1}
              autoFocus={focus}
              placeholder="Write your answer"
              aria-label="Answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
          </TextBox.Form>
        </div>
      )}

      {submitted && (
        <>
          <div className="mt-4">
            <ReviewCard.Body card={card} response={answer} />
          </div>
          {!last && (
            <button
              className={`${Button.style} mt-4`}
              disabled={loading}
              onClick={onNext}
            >
              Extra question
            </button>
          )}
        </>
      )}
    </div>
  );
}
