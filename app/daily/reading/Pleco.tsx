"use client";

import { useEffect, useState } from "react";

// Opens a word in the Pleco app, which has more slang. It shows only on phones
// and tablets, since there is no Pleco for computers.
export default function Pleco({ word }: { word: string }) {
  const [mobile, setMobile] = useState(false);

  // An iPad says it is a Mac, but a Mac has no touch screen.
  useEffect(() => {
    const { userAgent, maxTouchPoints } = navigator;
    setMobile(
      /iPhone|iPad|Android/.test(userAgent) ||
        (/Macintosh/.test(userAgent) && maxTouchPoints > 1),
    );
  }, []);

  if (!mobile) return null;
  return (
    <p className="pt-2">
      <a
        href={`plecoapi://x-callback-url/s?q=${encodeURIComponent(word)}`}
        className="text-neutral-600 hover:underline"
      >
        Pleco
      </a>
    </p>
  );
}
