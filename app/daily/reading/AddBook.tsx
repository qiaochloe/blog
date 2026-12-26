"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TextBox from "app/components/TextBox";
import { ReadClient } from "./ReadClient";

// Adds a novel from a link and opens it.
export default function AddBook() {
  const router = useRouter();
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const add = async () => {
    if (!link.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const { id } = await ReadClient.add(link);
      router.push(`/daily/reading/${id}`);
      // The sidebar lists the new novel.
      router.refresh();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <TextBox.Form
      action={busy ? "Adding" : "Add"}
      ready={link.trim() !== ""}
      error={error}
      onSubmit={add}
    >
      <input
        className={TextBox.input}
        placeholder="Paste a novel link from JJWXC, 17K or Zongheng"
        aria-label="Novel link"
        value={link}
        onChange={(e) => {
          setLink(e.target.value);
          setError("");
        }}
      />
    </TextBox.Form>
  );
}
