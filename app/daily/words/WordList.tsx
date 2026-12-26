"use client";

import { useState } from "react";
import Link from "next/link";
import { Volume2 } from "lucide-react";
import { ReviewStore } from "app/daily/ReviewStore";
import { ListedWord } from "app/daily/ReviewUser";
import type { Level } from "app/daily/WordScheduler";
import Entries from "../reading/Entries";
import { Speech } from "../reading/Speech";

// A word gets greener as it is learned.
const tones: Record<Level, string> = {
  new: "bg-sap-green-50",
  learning: "bg-sap-green-200",
  familiar: "bg-sap-green-300",
  known: "bg-sap-green-400",
};
const levels: Level[] = ["new", "learning", "familiar", "known"];

type Group = { key: string; title: React.ReactNode; words: ListedWord[] };

export type Order = "chapter" | "progress";

// The two orders. They are in the sidebar too, so only small screens show them.
const views: { by: Order; href: string; text: string }[] = [
  { by: "chapter", href: "/daily/words/chapter", text: "By chapter" },
  { by: "progress", href: "/daily/words/progress", text: "By progress" },
];

// Every saved word. Clicking a word says it and shows the rest under its group.
export default function WordList({
  words,
  by,
}: {
  words: ListedWord[];
  by: Order;
}) {
  const [open, setOpen] = useState<ListedWord | null>(null);

  const toggle = (word: ListedWord) => {
    if (open?.id === word.id) return setOpen(null);
    setOpen(word);
    if (!Speech.muted()) Speech.say(word.word);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
        <p className="flex gap-4 lg:hidden">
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
        <Legend />
      </div>

      {(by === "chapter" ? Groups.byChapter(words) : Groups.byProgress(words)).map(
        (group) => (
          <div key={group.key} className="mt-6">
            {group.title}
            <p
              lang="zh-Hans"
              className="mt-2 flex flex-wrap gap-2 text-lg"
            >
              {group.words.map((w) => (
                <button
                  key={w.id}
                  className={`rounded-md px-2 hover:ring-1 hover:ring-neutral-400 ${tones[w.level]} ${open?.id === w.id ? "ring-1 ring-neutral-400" : ""}`}
                  aria-expanded={open?.id === w.id}
                  onClick={() => toggle(w)}
                >
                  {w.word}
                </button>
              ))}
            </p>
            {open && group.words.some((w) => w.id === open.id) && (
              <Details word={open} />
            )}
          </div>
        ),
      )}
    </div>
  );
}

// What the shades mean, from new to known.
function Legend() {
  return (
    <p className="flex items-center gap-1 text-xs text-neutral-500">
      <span className="mr-0.5">New</span>
      {levels.map((level) => (
        <span key={level} className={`size-3 rounded-sm ${tones[level]}`} />
      ))}
      <span className="ml-0.5">Known</span>
    </p>
  );
}

class Groups {
  // Words are already in reading order. A book's title shows above its first
  // chapter.
  static byChapter(words: ListedWord[]): Group[] {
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

  static byProgress(words: ListedWord[]): Group[] {
    return levels
      .map((level) => ({
        level,
        words: words.filter((w) => w.level === level),
      }))
      .filter((g) => g.words.length > 0)
      .map((g) => ({
        key: g.level,
        words: g.words,
        title: (
          <h3 className="text-sm capitalize text-neutral-600">{g.level}</h3>
        ),
      }));
  }
}

const inline =
  "underline decoration-neutral-300 underline-offset-2 hover:text-neutral-900";

function Details({ word }: { word: ListedWord }) {
  const today = ReviewStore.today();
  return (
    <div className="mt-3 space-y-2 rounded-md bg-neutral-100 px-4 py-3 text-sm">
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
      </p>
      <Entries entries={word.entries} />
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
        {word.due <= today
          ? "Due for review."
          : `Next review ${ReviewStore.short(word.due, today)}.`}
      </p>
    </div>
  );
}
