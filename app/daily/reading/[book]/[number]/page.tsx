import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Session } from "app/daily/Session";
import ChapterView from "../../ChapterView";
import { NovelError } from "../../NovelSource";
import { ReadDb } from "../../ReadDb";
import { ReadPage } from "../../ReadPage";

type Props = { params: Promise<{ book: string; number: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const session = await Session.current();
  if (!session) return {};
  const { book, number } = await params;
  const title = await ReadDb.title(
    session.pin,
    ReadPage.number(book),
    ReadPage.number(number),
  );
  return title ? { title } : {};
}

export default async function Page({ params }: Props) {
  const session = await Session.current();
  if (!session) return null;
  const { book, number } = await params;
  const id = ReadPage.number(book);
  const date = await Session.today();
  const found = await ReadDb.chapter(
    session.pin,
    id,
    ReadPage.number(number),
    date,
  ).catch((e) => {
    // The novel site is down or the chapter has no text.
    if (e instanceof NovelError) return e;
    throw e;
  });
  if (!found) notFound();
  if (found instanceof NovelError) {
    return (
      <section className="content px-2">
        <p>
          {found.message} <Link href={`/daily/reading/${id}`}>All chapters</Link>
        </p>
      </section>
    );
  }
  const next = found.chapter.number + 1;
  after(() => ReadDb.prepare(session.pin, id, next));
  return (
    <ChapterView
      key={found.chapter.number}
      added={found.added}
      today={found.today}
      date={date}
      book={found.book}
      chapter={found.chapter}
    />
  );
}
