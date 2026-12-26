import Link from "next/link";
import Button from "app/components/Button";
import Panel from "app/daily/Panel";
import Progress from "app/daily/Progress";
import { sections } from "app/daily/sections";
import type { Book } from "./ReadClient";

// A novel in the library, with the place in it and a button that opens the
// current chapter.
export default function BookPanel({ book }: { book: Book }) {
  const { id, title, author, total, current, chapter, started } = book;
  return (
    <Panel section={sections.reading}>
      <p lang="zh-Hans" className="mb-3">
        <Link
          href={`/daily/reading/${id}`}
          prefetch={false}
          className="mr-2 text-lg font-semibold tracking-tight hover:underline"
        >
          {title}
        </Link>
        <span className="text-sm text-neutral-600">{author}</span>
      </p>
      <Progress
        at={current ?? total}
        total={total}
        label="Chapter"
        color="bg-tuscan-sun-300"
      />
      {current && (
        <Link
          href={`/daily/reading/${id}/${current}`}
          prefetch={false}
          className={`${Button.style} mt-4 inline-block`}
        >
          {started ? "Resume" : "Read"} <span lang="zh-Hans">{chapter}</span>
        </Link>
      )}
    </Panel>
  );
}
