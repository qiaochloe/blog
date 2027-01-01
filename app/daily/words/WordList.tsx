"use client";

import { useState } from "react";
import Link from "next/link";
import { Volume2 } from "lucide-react";
import { ReviewStore } from "app/daily/ReviewStore";
import { ListedWord, ReviewUser } from "app/daily/ReviewUser";
import Cantonese from "../reading/Cantonese";
import Entries from "../reading/Entries";
import Pleco from "../reading/Pleco";
import OriginList from "../reading/Origins";
import { Passage } from "../reading/Passage";
import type { Origins } from "../reading/ReadClient";
import { Speech } from "../reading/Speech";

// The color of a word, blended from three colors by how well it is known.
class Shade {
  static readonly fresh = "var(--color-neutral-100)";
  static readonly forgotten = "var(--color-new-york-pink-200)";
  static readonly halfway = "var(--color-tuscan-sun-100)";
  static readonly known = "var(--color-sap-green-400)";

  static of(progress: number | null): string {
    if (progress === null) return Shade.fresh;
    return progress < 0.5
      ? Shade.mix(Shade.forgotten, Shade.halfway, progress * 2)
      : Shade.mix(Shade.halfway, Shade.known, progress * 2 - 1);
  }

  private static mix(from: string, to: string, amount: number): string {
    return `color-mix(in oklab, ${from}, ${to} ${(amount * 100).toFixed(1)}%)`;
  }
}

type Group = { key: string; title?: React.ReactNode; words: ListedWord[] };

export type Order = "chapter" | "progress";

// The two orders. They are in the sidebar too, so only small screens show them.
const views: { by: Order; href: string; text: string }[] = [
  { by: "chapter", href: "/daily/words/chapter", text: "By chapter" },
  { by: "progress", href: "/daily/words/progress", text: "By progress" },
];

// Every saved word. Clicking a word says it and shows the rest under its group.
// A removed word stays faded until the page loads again, so it can be undone.
export default function WordList({
  words,
  origins,
  by,
}: {
  words: ListedWord[];
  origins: Origins;
  by: Order;
}) {
  const [open, setOpen] = useState<ListedWord | null>(null);
  const [removed, setRemoved] = useState<number[]>([]);

  const toggle = (word: ListedWord) => {
    if (open?.id === word.id) return setOpen(null);
    setOpen(word);
    if (!Speech.muted()) Speech.say(word.word);
  };

  const mark = ({ id }: ListedWord, gone: boolean) =>
    setRemoved((ids) => (gone ? [...ids, id] : ids.filter((i) => i !== id)));

  return (
    <div>
      <p className="flex gap-4 text-sm lg:hidden">
        {views.map((v) => (
          <Link
            key={v.by}
            href={v.href}
            prefetch={false}
            aria-current={v.by === by ? "page" : undefined}
            className={
              v.by === by
                ? "text-neutral-900 underline underline-offset-4"
                : "text-neutral-500 hover:text-neutral-900"
            }
          >
            {v.text}
          </Link>
        ))}
      </p>

      {Groups.of(words, by).map((group) => (
        <div key={group.key} className="mt-6">
          {group.title}
          <p
            lang="zh-Hans"
            className="mt-2 flex flex-wrap gap-2 text-lg"
          >
            {group.words.map((w) => (
              <button
                key={w.id}
                className={`rounded-md px-2 hover:ring-1 hover:ring-neutral-400 ${open?.id === w.id ? "ring-1 ring-neutral-400" : ""} ${removed.includes(w.id) ? "opacity-40" : ""}`}
                style={{ backgroundColor: Shade.of(w.progress) }}
                aria-expanded={open?.id === w.id}
                onClick={() => toggle(w)}
              >
                {w.word}
              </button>
            ))}
          </p>
          {open && group.words.some((w) => w.id === open.id) && (
            <Details
              key={open.id}
              word={open}
              origins={origins}
              removed={removed.includes(open.id)}
              onRemoved={(gone) => mark(open, gone)}
            />
          )}
        </div>
      ))}
    </div>
  );
}

class Groups {
  static of(words: ListedWord[], by: Order): Group[] {
    return by === "chapter"
      ? Groups.byChapter(words)
      : Groups.byProgress(words);
  }

  // One group in the order of the colors, from forgotten to known. Words with no
  // reviews are last.
  private static byProgress(words: ListedWord[]): Group[] {
    const rank = (word: ListedWord) => word.progress ?? 2;
    return [
      { key: "all", words: [...words].sort((a, b) => rank(a) - rank(b)) },
    ];
  }

  // Words are already in reading order. A book's title shows above its first
  // chapter.
  private static byChapter(words: ListedWord[]): Group[] {
    const groups: Group[] = [];
    for (const word of words) {
      const key = `${word.bookId}-${word.chapter}`;
      const last = groups[groups.length - 1];
      if (last?.key === key) {
        last.words.push(word);
        continue;
      }
      const newBook = last?.words[0].bookId !== word.bookId;
      groups.push({
        key,
        words: [word],
        title: (
          <>
            {newBook && (
              <h3 lang="zh-Hans" className="mb-1 font-semibold tracking-tight">
                <Link
                  className="hover:underline"
                  href={`/daily/reading/${word.bookId}`}
                  prefetch={false}
                >
                  {word.book}
                </Link>
              </h3>
            )}
            <p className="text-sm">
              <Link
                lang="zh-Hans"
                className="text-neutral-600 hover:text-neutral-900 hover:underline"
                href={`/daily/reading/${word.bookId}/${word.chapter}`}
                prefetch={false}
              >
                {word.chapterTitle}
              </Link>
            </p>
          </>
        ),
      });
    }
    return groups;
  }
}

const inline =
  "underline decoration-neutral-300 underline-offset-2 hover:text-neutral-900";

function Details({
  word,
  origins,
  removed,
  onRemoved,
}: {
  word: ListedWord;
  origins: Origins;
  removed: boolean;
  onRemoved: (removed: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const toggle = async () => {
    setBusy(true);
    const saved = await ReviewUser.remove(word.id, !removed);
    setBusy(false);
    setFailed(!saved);
    if (saved) onRemoved(!removed);
  };

  const today = ReviewStore.today();
  const characters = Passage.characters(
    word.word,
    origins,
    word.entries,
    word.jyutping,
  );
  return (
    <div className="sticky bottom-4 mt-3 max-h-[50vh] space-y-2 overflow-y-auto rounded-md bg-neutral-100 ring-4 ring-white px-4 py-3 text-sm">
      <p>
        <span lang="zh-Hans" className="text-base font-semibold">
          {word.word}
        </span>
        <button
          className="ml-2 align-middle text-neutral-500 hover:text-neutral-900"
          aria-label="Say it again"
          onClick={() => Speech.say(word.word)}
        >
          <Volume2 className="size-4" />
        </button>
        <Pleco word={word.word} />
        <button
          className="float-right leading-6 text-neutral-600 hover:underline"
          disabled={busy}
          onClick={toggle}
        >
          {removed ? "Undo" : "Remove"}
        </button>
      </p>
      {failed && <p className="text-red-600">Could not save. Try again.</p>}
      <Entries entries={word.entries} />
      <Cantonese word={word.word} jyutping={word.jyutping} />
      {characters.length > 0 && <OriginList characters={characters} />}
      <p lang="zh-Hans" className="text-neutral-600">
        {word.sentence}
      </p>
      <p className="text-neutral-600">
        <Link
          lang="zh-Hans"
          className={inline}
          href={`/daily/reading/${word.bookId}`}
          prefetch={false}
        >
          {word.book}
        </Link>
        ,{" "}
        <Link
          lang="zh-Hans"
          className={inline}
          href={`/daily/reading/${word.bookId}/${word.chapter}`}
          prefetch={false}
        >
          {word.chapterTitle}
        </Link>
        .{" "}
        {removed
          ? "Removed from review."
          : word.due <= today
            ? "Due for review."
            : `Next review ${ReviewStore.short(word.due, today)}.`}
      </p>
    </div>
  );
}
