import { CharacterDb } from "../CharacterDb";
import { Session } from "../Session";
import Title from "../Title";
import { WordDb } from "../WordDb";
import WordList, { Order } from "./WordList";

// Every saved word, in one of two orders. Each order has its own address.
export default async function WordsPage({ by }: { by: Order }) {
  const session = await Session.current();
  if (!session) return null;
  const words = await WordDb.list(session.pin);
  const origins = await CharacterDb.find(words.map((w) => w.word));
  return (
    <section className="content px-2">
      <Title text={`词汇 by ${by}`} />
      {words.length === 0 ? (
        <p>Words you highlight while reading show up here.</p>
      ) : (
        <WordList words={words} origins={origins} by={by} />
      )}
    </section>
  );
}
