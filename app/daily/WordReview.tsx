"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "app/components/Button";
import Progress from "./Progress";
import Cantonese from "./reading/Cantonese";
import Entries from "./reading/Entries";
import Origins from "./reading/Origins";
import Pleco from "./reading/Pleco";
import { ReviewUser, WordCard } from "./ReviewUser";

// Numbered as FSRS does.
const ratings = [
  { value: 1, text: "Forgot" },
  { value: 2, text: "Hard" },
  { value: 3, text: "Good" },
  { value: 4, text: "Easy" },
];

// A retry only asks if the word came back.
const retryRatings = ratings.filter(
  (r) => r.text === "Forgot" || r.text === "Good",
);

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

// Words from the reading page that are due today, one at a time. A forgotten word
// returns at the end in another sentence until it is remembered. Nothing shows
// after the last one.
export default function WordReview({
  words,
  onReviewed,
  onDone,
}: {
  words: WordCard[];
  onReviewed?: () => void;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [total] = useState(words.length);
  const [queue, setQueue] = useState(() =>
    words.map((card) => ({ card, tries: 0 })),
  );
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const { card, tries } = queue[0] ?? { card: null, tries: 0 };
  const retry = tries > 0;
  const sentence = card?.sentences[tries % card.sentences.length] ?? "";
  const choices = retry ? retryRatings : ratings;

  // Only the first rating is saved, since it shows what was remembered after
  // the gap.
  const grade = async (rating: number) => {
    if (!card || !shown || busy) return;
    if (!choices.some((r) => r.value === rating)) return;
    if (!retry) {
      setBusy(true);
      const saved = await ReviewUser.grade(card, rating);
      setBusy(false);
      setFailed(!saved);
      if (!saved) return;
      onReviewed?.();
    }
    const rest = queue.slice(1);
    if (rating === 1) rest.push({ card, tries: tries + 1 });
    advance(rest);
  };

  const remove = async () => {
    if (!card || busy) return;
    setBusy(true);
    const removed = await ReviewUser.remove(card.id);
    setBusy(false);
    setFailed(!removed);
    if (removed) advance(queue.slice(1));
  };

  const advance = (rest: typeof queue) => {
    setQueue(rest);
    setShown(false);
    if (rest.length > 0) return;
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
        at={total - queue.length + 1}
        total={total}
        label="Word"
        color="bg-sap-green-400"
      />
      <p lang="zh-Hans" className="mt-3 text-xl leading-relaxed">
        <Marked text={sentence} word={card.word} />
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
              <Pleco word={card.word} />
              <button
                lang="en"
                className="float-right text-sm font-normal leading-6 text-neutral-600 hover:underline"
                disabled={busy}
                onClick={remove}
              >
                Remove
              </button>
            </p>
            <Entries entries={card.entries} />
            <Cantonese word={card.word} jyutping={card.jyutping} />
            {sentence !== card.sentence && (
              <p lang="zh-Hans" className="pt-1 text-neutral-600">
                <Marked text={card.sentence} word={card.word} />
              </p>
            )}
            {card.characters.length > 0 && (
              <div className="pt-2">
                <Origins characters={card.characters} />
              </div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {choices.map(({ value, text }) => (
              <button
                key={text}
                className={Button.style}
                disabled={busy}
                onClick={() => grade(value)}
              >
                {text}
                {!retry && (
                  <span className="text-neutral-500">
                    {" "}
                    {card.gaps[value - 1]}{" "}
                    {card.gaps[value - 1] === 1 ? "day" : "days"}
                  </span>
                )}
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
