import Link from "next/link";
import Button from "app/components/Button";
import type { Preview } from "./ReadClient";

// The next chapter to read, with the lines where the reader stopped. title is
// the book's name, for pages that do not show it already.
export default function ChapterPreview({
  preview,
  title,
}: {
  preview: Preview;
  title?: string;
}) {
  const { book, number, chapter, started, excerpt } = preview;
  const href = `/daily/reading/${book}/${number}`;
  return (
    <>
      {title && (
        <p lang="zh-Hans" className="text-sm">
          <Link
            href={`/daily/reading/${book}`}
            prefetch={false}
            className="text-neutral-600 hover:text-neutral-900 hover:underline"
          >
            {title}
          </Link>
        </p>
      )}
      <h2 lang="zh-Hans" className="text-lg font-semibold tracking-tight">
        <Link href={href} prefetch={false} className="hover:underline">
          {chapter}
        </Link>
      </h2>
      {excerpt && (
        <p lang="zh-Hans" className="mt-1 line-clamp-3 leading-loose">
          {excerpt}
        </p>
      )}
      {/* Loads the chapter ahead, unless its text is still being fetched. */}
      <Link
        href={href}
        prefetch={excerpt !== ""}
        className={`${Button.style} mt-3 inline-block`}
      >
        {started ? "Resume" : "Read"}
      </Link>
    </>
  );
}
