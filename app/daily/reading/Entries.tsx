import { Definition } from "./ReadClient";

const sources = { story: "in this story", wiktionary: "Wiktionary" };

// Dictionary entries for a word, one per reading. A phrase that has no entry
// shows the words in it.
export default function Entries({ entries }: { entries: Definition[] }) {
  if (entries.length === 0) return <p>Not in the dictionary.</p>;
  return (
    <div className="space-y-1">
      {entries.map((entry, i) => (
        <div key={i}>
          <p className="text-neutral-600">
            {entry.part && <span lang="zh-Hans">{entry.part} </span>}
            {entry.pinyin}
            {entry.source && `, ${sources[entry.source]}`}
          </p>
          <p>{entry.definitions.join(", ")}</p>
        </div>
      ))}
    </div>
  );
}
