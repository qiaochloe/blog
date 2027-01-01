"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { Speech } from "./Speech";

// How a word is said in Cantonese. The button shows only on a device with a
// Cantonese voice, since another voice would say it in Mandarin.
export default function Cantonese({
  word,
  jyutping,
}: {
  word: string;
  jyutping: string;
}) {
  const [voiced, setVoiced] = useState(false);

  // Browsers load their voices late.
  useEffect(() => {
    const voices = window.speechSynthesis;
    if (!voices) return;
    const check = () => setVoiced(Speech.has("cantonese"));
    check();
    voices.addEventListener?.("voiceschanged", check);
    return () => voices.removeEventListener?.("voiceschanged", check);
  }, []);

  if (!jyutping) return null;
  return (
    <p className="text-neutral-600">
      <span lang="zh-Hans">粤</span> {jyutping}
      {voiced && (
        <button
          className="ml-2 align-middle text-neutral-500 hover:text-neutral-900"
          aria-label="Say it in Cantonese"
          onClick={() => Speech.say(word, "cantonese")}
        >
          <Volume2 className="size-4" />
        </button>
      )}
    </p>
  );
}
