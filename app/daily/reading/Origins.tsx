import { Character, Part, ReadClient } from "./ReadClient";

// What each character in a word means and how it is built, with a note when the parts do not
// explain it. A phrase of three or more characters is brief, so the ratings stay
// on screen in a review.
export default function Origins({ characters }: { characters: Character[] }) {
  if (characters.length > 2) return <Brief characters={characters} />;
  return (
    <div className="origins space-y-3">
      {characters.map((c) => (
        <div key={c.character}>
          {characters.length > 1 && (
            <p>
              <span lang="zh-Hans" className="font-semibold">
                {c.character}
              </span>{" "}
              <span className="text-neutral-600">
                {[c.pinyin, c.jyutping].filter(Boolean).join(", ")}
              </span>
            </p>
          )}
          {c.readings.length > 0 && <p>{meaning(c)}</p>}
          {c.parts.length > 0 && (
            <div className="grid grid-cols-[auto_auto_1fr] gap-x-3">
              {c.parts.map((p, i) => (
                <div key={i} className="contents">
                  <span lang="zh-Hans">{p.character}</span>
                  <span className="text-neutral-500">
                    {p.roles.join(" and ")}
                  </span>
                  <span>
                    {[p.text, p.pinyin, p.more].filter(Boolean).join(", ")}
                  </span>
                </div>
              ))}
            </div>
          )}
          {c.note && <p className="mt-1 text-neutral-600">{c.note}</p>}
        </div>
      ))}
    </div>
  );
}

// A few meanings and one line of parts for each character, so the panel stays short while reading.
// One or two characters also get their notes. In a longer phrase, only a
// character with no parts shows the first sentence of its note.
export function Brief({ characters }: { characters: Character[] }) {
  if (characters.length === 0) return null;
  const phrase = characters.length > 2;
  return (
    <div className="origins space-y-0.5 text-neutral-600">
      {characters.map((c) => (
        <div key={c.character} className="flex gap-2">
          {characters.length > 1 && (
            <span lang="zh-Hans" className="text-black">
              {c.character}
            </span>
          )}
          <div>
            {c.readings.length > 0 && (
              <p className="text-black">{meaning(c, ReadClient.meanings)}</p>
            )}
            {c.parts.map((p, i) => (
              <span key={i}>
                {i > 0 && ", "}
                <span lang="zh-Hans">{p.character}</span> {says(p)}
              </span>
            ))}
            {!phrase && c.note && <p>{c.note}</p>}
            {phrase && c.parts.length === 0 && (
              <p>{c.note?.split(/(?<=\.) /)[0]}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// The meanings of a character, up to a number for each reading.
function meaning({ readings }: Character, most?: number): string {
  return readings
    .map((r) => r.definitions.slice(0, most).join(", "))
    .join("; ");
}

// A part in a few words.
function says({ roles, text, pinyin }: Part): string {
  const sound =
    roles.includes("sound") &&
    (pinyin ? `sounds like ${pinyin}` : "gives the sound");
  return [text, sound].filter(Boolean).join(" and ") || roles.join(" and ");
}
