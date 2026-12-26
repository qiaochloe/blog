import { Metadata } from "next";
import { ReviewDb } from "../ReviewDb";
import ReviewHistory from "../ReviewHistory";
import { ReviewStore } from "../ReviewStore";
import { Session } from "../Session";
import Title from "../Title";

export const metadata: Metadata = { title: "Past questions" };

type Props = { searchParams: Promise<{ date?: string | string[] }> };

// Past questions. A date in the address shows the answers from that day.
export default async function Page({ searchParams }: Props) {
  const session = await Session.current();
  if (!session) return null;
  const { date } = await searchParams;
  const day = ReviewStore.isDate(date) ? date : null;
  const log = await ReviewDb.log(session.pin);
  const cards = await ReviewDb.cards(log.map((e) => e.cardId));
  return (
    <section className="content px-2">
      <Title text="Past questions" />
      {log.length === 0 && !day ? (
        <p>Questions you answer show up here.</p>
      ) : (
        <ReviewHistory
          key={day}
          cards={cards}
          log={log}
          date={day}
          today={await Session.today()}
        />
      )}
    </section>
  );
}
