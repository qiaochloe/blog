"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import DailyNav from "./DailyNav";
import NextQuestion from "./NextQuestion";
import Panel from "./Panel";
import ReviewCalendar from "./ReviewCalendar";
import { ReviewStore } from "./ReviewStore";
import ChapterPreview from "./reading/ChapterPreview";
import { Section, sections } from "./sections";
import type { Today as State } from "./ReviewUser";
import Tree from "./Tree";
import WordReview from "./WordReview";

// The three daily things, a tree that fills as they are done, and a calendar.
export default function Today({ today, date }: { today: State; date: string }) {
  const { words, reading, question } = today;
  const chapter = reading.next;
  const [done, setDone] = useState({
    words: words.done,
    chapter: reading.done,
    question: question.done,
  });
  // A question answered here stays open, so its answer can be read. One done
  // before the page opened is a single line, until an extra one is asked for.
  const [closed, setClosed] = useState(question.done || !question.card);

  // Something with nothing to do counts as done.
  const full = {
    words: done.words || words.cards.length === 0,
    chapter: done.chapter || (!chapter && reading.books > 0),
    question: done.question || !question.card,
  };

  return (
    <div>
      <header className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
          <p className="mt-1 text-sm text-neutral-600">
            {ReviewStore.long(date)}
          </p>
          <div className="mt-3 lg:hidden">
            <DailyNav />
          </div>
        </div>
        <Tree full={full} />
      </header>

      <div className="space-y-3">
        {closed ? (
          <Line
            {...sections.notes}
            done
            more={
              question.card
                ? { text: "Extra question", onClick: () => setClosed(false) }
                : undefined
            }
          />
        ) : (
          <Panel section={sections.notes}>
            <p className="mb-2">
              <Name {...sections.notes} />
            </p>
            <NextQuestion
              card={question.card}
              onSaved={() => setDone((d) => ({ ...d, question: true }))}
            />
          </Panel>
        )}

        {!chapter ? (
          <Line
            {...sections.reading}
            done={full.chapter}
            more={
              reading.books === 0
                ? { href: "/daily/reading", text: "Add a novel" }
                : undefined
            }
          />
        ) : done.chapter ? (
          <Line
            {...sections.reading}
            done
            more={{
              href: `/daily/reading/${chapter.book}/${chapter.number}`,
              text: chapter.started ? "Resume" : "Next chapter",
            }}
          />
        ) : (
          <Panel section={sections.reading}>
            <p className="mb-2">
              <Name {...sections.reading} />
            </p>
            <ChapterPreview preview={chapter} title={chapter.title} />
          </Panel>
        )}

        {full.words ? (
          <Line {...sections.words} done />
        ) : (
          <Panel section={sections.words}>
            <p className="mb-2">
              <Name {...sections.words} />
            </p>
            <WordReview
              words={words.cards}
              onDone={() => setDone((d) => ({ ...d, words: true }))}
            />
          </Panel>
        )}
      </div>

      <div className="mt-10">
        <ReviewCalendar dates={today.dates} today={date} />
      </div>
    </div>
  );
}

// The name of a section, which opens its page.
function Name({ href, label, lang, text }: Section) {
  return (
    <Link
      href={href}
      lang={lang}
      prefetch={false}
      className={`text-sm font-semibold hover:underline ${text}`}
    >
      {label}
    </Link>
  );
}

const quiet =
  "ml-auto text-sm text-neutral-600 hover:text-neutral-900 hover:underline";

type More = { text: string; href?: string; onClick?: () => void };

// A panel with nothing left in it. It gets a check, and a way to do more if
// there is any.
function Line({
  done,
  more,
  ...section
}: Section & { done: boolean; more?: More }) {
  return (
    <section
      aria-label={section.label}
      className={`flex items-center gap-2 rounded-md px-5 py-3 ${section.panel}`}
    >
      <Name {...section} />
      {done && (
        <Check
          role="img"
          aria-label="Done"
          className={`size-4 ${section.text}`}
        />
      )}
      {more?.href && (
        <Link href={more.href} prefetch={false} className={quiet}>
          {more.text}
        </Link>
      )}
      {more?.onClick && (
        <button className={quiet} onClick={more.onClick}>
          {more.text}
        </button>
      )}
    </section>
  );
}
