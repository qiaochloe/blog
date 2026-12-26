"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "app/components/Button";
import Progress from "./Progress";
import Entries from "./reading/Entries";
import { ReviewUser, WordCard } from "./ReviewUser";

const ratings = ["Forgot", "Hard", "Good", "Easy"];

// A sentence with the word marked.
function Marked({ text, word }: { text: string; word: string }) {
  const parts = text.split(word);
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && (
            <mark className="bg-tuscan-sun-100 text-inherit">{word}</mark>
          )}
          {part}
        </span>
      ))}
    </>
  );
}

// Words from the reading page that are due today, one at a time. Nothing shows
// after the last one.
export default function WordReview({
  words,
  onDone,
}: {
  words: WordCard[];
  onDone?: () => void;
}) {
  const router = useRouter();
  const [total] = useState(words.length);
  const [cards, setCards] = useState(words);
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const card = cards[0];

  // Ratings run from 1 for forgot to 4 for easy.
  const grade = async (rating: number) => {
    if (!card || !shown || busy) return;
    setBusy(true);
    const saved = await ReviewUser.grade(card, rating);
    setBusy(false);
    setFailed(!saved);
    if (!saved) return;
    setCards(cards.slice(1));
    setShown(false);
    if (cards.length > 1) return;
    onDone?.();
    // The calendar changes too.
    router.refresh();
  };

  // Space shows the meaning and 1 to 4 rate the word.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!card || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as Element;
      if (target.closest("input, textarea, select")) return;
      if (/^[1-4]$/.test(e.key)) return void grade(Number(e.key));
      if (e.key !== " " || target.closest("a, button")) return;
      e.preventDefault();
      setShown(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!card) return null;

  return (
    <div>
      <Progress
        at={total - cards.length + 1}
        total={total}
        label="Word"
        color="bg-sap-green-400"
      />
      <p lang="zh-Hans" className="mt-3 text-xl leading-relaxed">
        <Marked text={card.sentence} word={card.word} />
      </p>

      {!shown && (
        <button
          className={`${Button.style} mt-3`}
          onClick={() => setShown(true)}
        >
          Show meaning
        </button>
      )}

      {shown && (
        <>
          <div className="mt-3 space-y-1 rounded-md bg-[var(--fill,var(--color-neutral-100))] px-4 py-3 text-sm">
            <p lang="zh-Hans" className="text-base font-semibold">
              {card.word}
            </p>
            <Entries entries={card.entries} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {ratings.map((text, i) => (
              <button
                key={text}
                className={Button.style}
                disabled={busy}
                onClick={() => grade(i + 1)}
              >
                {text}{" "}
                <span className="text-neutral-500">
                  {card.gaps[i]} {card.gaps[i] === 1 ? "day" : "days"}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {failed && (
        <p className="mt-2 text-sm text-red-600">Could not save. Try again.</p>
      )}
    </div>
  );
}
