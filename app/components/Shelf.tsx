"use client";

import SmartLink from "app/components/SmartLink";
import { ReactNode, useEffect, useRef, useState } from "react";
import { ModalImage } from "./ModalImage";
import { formatDate } from "app/utils/format";

export type Status = "Reading" | "Read" | "To Read";

// A finishedDate can hold one of these instead of a date
export type UnreadStatus = Exclude<Status, "Read">;

type ShelvedBook = {
  title: string;
  finishedDate: string | Date | null;
  tags?: readonly string[];
};

export class Shelf {
  static statuses: Status[] = ["Reading", "Read", "To Read"];

  // Orders books by status, then dates newest first, then labels newest
  // first, then books with no date, then by title. To Read books are
  // ordered by subject instead of date when subjects are given.
  static compare(
    a: ShelvedBook,
    b: ShelvedBook,
    labels: readonly string[],
    subjects: readonly string[] = [],
  ) {
    const status =
      Shelf.statuses.indexOf(Shelf.statusOf(a.finishedDate)) -
      Shelf.statuses.indexOf(Shelf.statusOf(b.finishedDate));
    if (status !== 0) return status;

    if (Shelf.statusOf(a.finishedDate) === "To Read") {
      const subject =
        Shelf.subjectRank(a, subjects) - Shelf.subjectRank(b, subjects);
      if (subject !== 0) return subject;
    }

    const rank =
      Shelf.rank(a.finishedDate, labels) - Shelf.rank(b.finishedDate, labels);
    if (rank !== 0) return rank;

    if (a.finishedDate instanceof Date && b.finishedDate instanceof Date) {
      return b.finishedDate.getTime() - a.finishedDate.getTime();
    }
    return a.title.localeCompare(b.title);
  }

  // Position of the book's earliest tag in the subject order
  static subjectRank(book: ShelvedBook, subjects: readonly string[]) {
    const ranks = (book.tags ?? [])
      .map((tag) => subjects.indexOf(tag))
      .filter((i) => i !== -1);
    return ranks.length > 0 ? Math.min(...ranks) : subjects.length;
  }

  // Splits books into groups by subject in subject order. Books with no
  // subject go in a final group with an empty name.
  static groupBySubject<T extends ShelvedBook>(
    books: T[],
    subjects: readonly string[],
  ): [string, T[]][] {
    const groups = new Map<string, T[]>();
    for (const book of books) {
      const subject = subjects[Shelf.subjectRank(book, subjects)] ?? "";
      groups.set(subject, [...(groups.get(subject) ?? []), book]);
    }
    return Array.from(groups.entries());
  }

  // Labels are listed oldest first, so later labels rank higher
  static rank(date: ShelvedBook["finishedDate"], labels: readonly string[]) {
    if (date instanceof Date) return 0;
    if (typeof date === "string" && labels.includes(date)) {
      return labels.length - labels.indexOf(date);
    }
    return labels.length + 1;
  }

  // Anchor id for a book, e.g. "Outliers" becomes "outliers"
  static slug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  // Cover filenames for a book, or none if it has no cover
  static imagesOf(book: { img?: string } | { imgs: string[] }): string[] {
    if ("imgs" in book) return book.imgs;
    return book.img ? [book.img] : [];
  }

  // Any date, or no date at all, means the book is read
  static statusOf(finishedDate: unknown): Status {
    return finishedDate === "Reading" || finishedDate === "To Read"
      ? finishedDate
      : "Read";
  }
}

const coverWidth = 125;
const stackOffset = 16;

// Renders one cover, or a stack of covers layered on top of each other.
// The first image sits on top. Clicking a cover under the top one rotates
// the stack so that cover comes to the top.
export function BookCovers({
  dir,
  imgs,
  title,
}: {
  dir: string;
  imgs: string[];
  title: string;
}) {
  const [top, setTop] = useState(0);
  const width = coverWidth - stackOffset * (imgs.length - 1);
  return (
    <div
      className="grid"
      style={{
        width: coverWidth,
        marginBottom: stackOffset * (imgs.length - 1),
      }}
    >
      {imgs.map((img, i) => {
        const depth = (i - top + imgs.length) % imgs.length;
        return (
          <div
            key={img}
            className="[grid-area:1/1] self-start justify-self-start transition-transform duration-300"
            style={{
              zIndex: imgs.length - depth,
              transform: `translate(${depth * stackOffset}px, ${depth * stackOffset}px)`,
            }}
            onClickCapture={(e) => {
              if (depth === 0) return;
              e.stopPropagation();
              setTop(i);
            }}
          >
            <ModalImage
              src={`/${dir}/${img}`}
              alt={title}
              width={100}
              height={100}
              style={{ height: "auto", width }}
              className="rounded-md shadow-md"
            />
          </div>
        );
      })}
    </div>
  );
}

export function BookTitle({
  title,
  author,
  href,
  date,
}: {
  title: string;
  author?: string;
  href?: string;
  date: string | Date | null;
}) {
  return (
    <div className="flex justify-between py-1 gap-x-2 items-end">
      <div>
        {href ? (
          <SmartLink
            href={href}
            className="font-medium"
            style={{ color: "black", textDecorationColor: "black" }}
          >
            {title}
          </SmartLink>
        ) : (
          <span className="font-medium">{title}</span>
        )}
        {author && <div className="text-neutral-600 text-sm">{author}</div>}
      </div>
      <div className="text-neutral-600 text-sm text-right whitespace-nowrap">
        {Shelf.statusOf(date) === "Read" && formatDate(date)}
      </div>
    </div>
  );
}

const collapseAt = 224;

// Comments taller than collapseAt pixels collapse to a short preview with
// a Read more toggle. Pass Markdown as html or anything else as children.
// The inner div is never clamped, so its height is right in both states.
export function BookComments({
  html,
  children,
}: {
  html?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [tooLong, setTooLong] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setTooLong(el.offsetHeight > collapseAt);
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const clamped = tooLong && !expanded;
  return (
    <div className="text-neutral-600 text-sm mb-0.5">
      <div
        className={clamped ? "max-h-24 overflow-hidden" : ""}
        style={
          clamped
            ? {
                maskImage: "linear-gradient(to bottom, black 60%, transparent)",
              }
            : undefined
        }
      >
        <div
          ref={ref}
          dangerouslySetInnerHTML={html ? { __html: html } : undefined}
        >
          {html ? undefined : children}
        </div>
      </div>
      {tooLong && (
        <button
          className="block mt-2 text-neutral-800 underline underline-offset-2"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}

// To Read books grouped by subject. Each group has a curly brace on the
// left that points to its subject.
export function ToReadList({
  books,
  subjects = [],
}: {
  books: (ShelvedBook & { author?: string; href?: string })[];
  subjects?: readonly string[];
}) {
  const groups = Shelf.groupBySubject(books, subjects);
  return (
    <div className="py-1">
      {groups.map(([subject, group]) => (
        <div
          key={subject}
          className="flex items-stretch gap-x-1 sm:gap-x-2 py-1.5"
        >
          {subject && (
            <>
              <div className="w-[4.5rem] sm:w-24 shrink-0 self-center text-right text-xs text-neutral-600">
                {subject}
              </div>
              <CurlyBrace />
            </>
          )}
          <div className="flex-1 min-w-0">
            {group.map((book) => (
              <ToReadRow
                key={book.title}
                title={book.title}
                author={book.author}
                href={book.href}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// A left-pointing curly brace that stretches to its parent's height
function CurlyBrace() {
  const line = "border-neutral-400";
  return (
    <div className="flex w-3 shrink-0 flex-col">
      <div className={`ml-[6px] h-2 border-l border-t rounded-tl-md ${line}`} />
      <div className={`ml-[6px] flex-1 border-l ${line}`} />
      <div className={`w-[7px] h-2 border-r border-b rounded-br-md ${line}`} />
      <div className={`w-[7px] h-2 border-r border-t rounded-tr-md ${line}`} />
      <div className={`ml-[6px] flex-1 border-l ${line}`} />
      <div className={`ml-[6px] h-2 border-l border-b rounded-bl-md ${line}`} />
    </div>
  );
}

// A compact row for an unread book. Every row shares the same columns so
// titles and authors line up.
function ToReadRow({
  title,
  author,
  href,
}: {
  title: string;
  author?: string;
  href?: string;
}) {
  return (
    <div
      id={Shelf.slug(title)}
      className="grid grid-cols-[3fr_2fr] gap-x-3 sm:gap-x-4 py-1 text-sm scroll-mt-4"
    >
      {href ? <SmartLink href={href}>{title}</SmartLink> : <span>{title}</span>}
      {author && <span className="text-neutral-600">{author}</span>}
    </div>
  );
}
