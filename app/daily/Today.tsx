"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import DailyNav from "./DailyNav";
import Panel from "./Panel";
import Question from "./Question";
import ReviewCalendar from "./ReviewCalendar";
import { ReviewStore } from "./ReviewStore";
import ChapterPreview from "./reading/ChapterPreview";
import { Section, sections } from "./sections";
import { ReviewUser, Today as State, WordCard } from "./ReviewUser";
import Tree from "./Tree";
import WordReview from "./WordReview";

// The three daily things, a tree that fills as they are done, and a calendar.
export default function Today({ today, date }: { today: State; date: string }) {
  const { words, reading, question } = today;
  const chapter = reading.next;
  const [done, setDone] = useState({
    words: words.reviewed,
    chapter: reading.done,
    question: question !== null && question.response !== null,
  });
  // Whether the last word due was reviewed or removed.
  const [noWords, setNoWords] = useState(words.cards.length === 0);
  // New words asked for after the daily ones.
  const [extra, setExtra] = useState<WordCard[]>([]);
  const [failed, setFailed] = useState(false);

  const wordReviewed = () => setDone((d) => ({ ...d, words: true }));

  const moreWords = async () => {
    const cards = await ReviewUser.moreWords();
    setFailed(!cards);
    if (cards) setExtra(cards);
  };

  // One review is enough for words. Having no words or question counts once
  // something else is done. The calendar uses the same rule, so its square for
  // today matches the tree.
  const active = today.active || Object.values(done).some(Boolean);
  const full = {
    words: done.words || (active && noWords),
    chapter: done.chapter,
    question: done.question || (active && !question),
  };
  const count = Object.values(full).filter(Boolean).length;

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
        {question ? (
          <Panel section={sections.notes}>
            <div className="mb-2 flex items-center gap-2">
              <Name {...sections.notes} />
              {done.question && (
                <>
                  <Done section={sections.notes} />
                  <More {...moreQuestions} />
                </>
              )}
            </div>
            <Question
              question={question}
              onSaved={() => setDone((d) => ({ ...d, question: true }))}
            />
          </Panel>
        ) : (
          <Line {...sections.notes} done more={moreQuestions} />
        )}

        {!chapter ? (
          <Line
            {...sections.reading}
            done={full.chapter}
            more={
              full.chapter
                ? undefined
                : { href: "/daily/reading", text: "Add a novel" }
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

        {extra.length > 0 ? (
          <Panel section={sections.words}>
            <div className="mb-2 flex items-center gap-2">
              <Name {...sections.words} />
              <Done section={sections.words} />
            </div>
            <WordReview
              words={extra}
              onReviewed={wordReviewed}
              onDone={() => setExtra([])}
            />
          </Panel>
        ) : noWords ? (
          <>
            <Line
              {...sections.words}
              done
              more={
                words.waiting
                  ? { text: "More words", onClick: moreWords }
                  : undefined
              }
            />
            {failed && (
              <p className="text-sm text-red-600">
                Could not load words. Try again.
              </p>
            )}
          </>
        ) : (
          <Panel section={sections.words}>
            <p className="mb-2">
              <Name {...sections.words} />
            </p>
            <WordReview
              words={words.cards}
              onReviewed={wordReviewed}
              onDone={() => setNoWords(true)}
            />
          </Panel>
        )}
      </div>

      <div className="mt-10">
        <ReviewCalendar
          counts={{ ...today.days, [date]: count }}
          today={date}
        />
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

// Opens a page, or does something in place.
type MoreLink = { text: string } & (
  | { href: string; onClick?: never }
  | { onClick: () => void; href?: never }
);

const moreQuestions: MoreLink = {
  text: "More questions",
  href: sections.notes.href,
};

function More({ text, href, onClick }: MoreLink) {
  const style =
    "ml-auto text-sm text-neutral-600 hover:text-neutral-900 hover:underline";
  return href ? (
    <Link href={href} prefetch={false} className={style}>
      {text}
    </Link>
  ) : (
    <button className={style} onClick={onClick}>
      {text}
    </button>
  );
}

function Done({ section }: { section: Section }) {
  return (
    <Check
      role="img"
      aria-label="Done"
      className={`size-4 ${section.text}`}
    />
  );
}

// A panel with nothing left in it. It gets a check, and a way to do more if
// there is any.
function Line({
  done,
  more,
  ...section
}: Section & { done: boolean; more?: MoreLink }) {
  return (
    <section
      aria-label={section.label}
      className={`flex items-center gap-2 rounded-md px-5 py-3 ${section.panel}`}
    >
      <Name {...section} />
      {done && <Done section={section} />}
      {more && <More {...more} />}
    </section>
  );
}
