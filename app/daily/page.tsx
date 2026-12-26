import { after } from "next/server";
import { ReadDb } from "./reading/ReadDb";
import { Session } from "./Session";
import SignOut from "./SignOut";
import Today from "./Today";
import { TodayDb } from "./TodayDb";

export default async function Page() {
  const session = await Session.current();
  if (!session) return null;
  const date = await Session.today();
  const today = await TodayDb.get(session.pin, date);

  // A chapter that was never opened has no text yet, so get it for next time.
  const next = today.reading.next;
  if (next && !next.excerpt) {
    after(() => ReadDb.prepare(session.pin, next.book, next.number));
  }
  return (
    <section className="content px-2">
      <Today key={date} today={today} date={date} />
      <SignOut name={session.name} />
    </section>
  );
}
