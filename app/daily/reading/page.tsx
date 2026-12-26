import { Metadata } from "next";
import { Session } from "app/daily/Session";
import Title from "app/daily/Title";
import AddBook from "./AddBook";
import BookPanel from "./BookPanel";
import { ReadDb } from "./ReadDb";

export const metadata: Metadata = { title: "All novels" };

export default async function Page() {
  const session = await Session.current();
  if (!session) return null;
  const books = await ReadDb.books(session.pin);

  return (
    <section className="content px-2">
      <Title text="All novels" />
      <AddBook />
      <div className="mt-6 space-y-3">
        {books.map((b) => (
          <BookPanel key={b.id} book={b} />
        ))}
      </div>
    </section>
  );
}
