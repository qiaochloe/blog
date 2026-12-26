import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import Panel from "app/daily/Panel";
import Progress from "app/daily/Progress";
import { Session } from "app/daily/Session";
import Title from "app/daily/Title";
import { sections } from "app/daily/sections";
import ChapterPreview from "../ChapterPreview";
import { ReadDb } from "../ReadDb";
import { ReadPage } from "../ReadPage";

type Props = { params: Promise<{ book: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const session = await Session.current();
  if (!session) return {};
  const id = ReadPage.number((await params).book);
  const book = await ReadDb.book(session.pin, id);
  return book ? { title: book.title } : {};
}

// A novel with the place in it, the next chapter to read and every chapter. Read
// ones are gray.
export default async function Page({ params }: Props) {
  const session = await Session.current();
  if (!session) return null;
  const id = ReadPage.number((await params).book);
  const contents = await ReadDb.contents(session.pin, id);
  if (!contents) notFound();
  const { book, chapters, next } = contents;

  // A chapter that was never opened has no text yet, so get it for next time.
  if (next && !next.excerpt) {
    after(() => ReadDb.prepare(session.pin, id, next.number));
  }

  return (
    <section className="content px-2">
      <Title text={book.title} lang="zh-Hans" />
      <p className="text-sm text-neutral-600">
        <span lang="zh-Hans">{book.author}</span>.{" "}
        <a href={book.url} target="_blank">
          Original
        </a>
      </p>
      <Progress
        at={book.current ?? book.total}
        total={book.total}
        label="Chapter"
        color="bg-tuscan-sun-300"
      />
      {next && (
        <div className="mt-6">
          <Panel section={sections.reading}>
            <ChapterPreview preview={next} />
          </Panel>
        </div>
      )}
      <div className="mt-6">
        {chapters.map((c) => (
          <div
            key={c.number}
            className="flex items-baseline justify-between gap-x-4 pb-1"
          >
            <Link
              lang="zh-Hans"
              href={`/daily/reading/${id}/${c.number}`}
              prefetch={false}
              className={`tracking-tight hover:underline ${
                c.readOn ? "text-neutral-500" : "font-medium text-neutral-900"
              }`}
            >
              {c.title}
            </Link>
            <span className="shrink-0 text-sm tracking-tight text-neutral-500">
              {c.number}
            </span>
          </div>
        ))}
      </div>
      {book.locked && (
        <p className="mt-4 text-sm text-neutral-500">
          The chapters after this are paid.
        </p>
      )}
    </section>
  );
}
