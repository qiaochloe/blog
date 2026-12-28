"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import TextBox from "app/components/TextBox";
import ReviewCard from "./ReviewCard";
import type { Question as Data } from "./ReviewStore";
import { ReviewUser } from "./ReviewUser";

// A question with a box for the answer. Once answered, the response and the
// answer take the place of the box. date shows on the right.
export default function Question({
  question,
  date,
  onSaved,
}: {
  question: Data;
  date?: string;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const response = question.response ?? (submitted ? answer.trim() : null);

  // Grow the box to fit its text.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [answer]);

  const submit = async () => {
    if (busy || response !== null || !answer.trim()) return;
    setBusy(true);
    const saved = await ReviewUser.answer(question.id, answer.trim());
    setBusy(false);
    setFailed(!saved);
    setSubmitted(saved);
    if (!saved) return;
    onSaved?.();
    // Otherwise the back button shows a copy from before the answer.
    router.refresh();
  };

  // Cmd+Enter submits.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div>
      <ReviewCard.Meta card={question}>
        {date && <span className="text-neutral-500">{date}</span>}
      </ReviewCard.Meta>
      <h2 className="mt-2 whitespace-pre-wrap text-lg font-semibold leading-snug tracking-tight">
        {question.question}
      </h2>
      <div className="mt-4">
        {response !== null ? (
          <ReviewCard.Body card={question} response={response} />
        ) : (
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
              placeholder="Write your answer"
              aria-label="Answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
          </TextBox.Form>
        )}
      </div>
    </div>
  );
}
