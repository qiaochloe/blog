"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TextBox from "app/components/TextBox";
import { ReviewUser } from "./ReviewUser";

// Asks for a pin, then shows the page that was asked for.
export default function PinForm() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const login = async () => {
    if (!pin.trim() || busy) return;
    setBusy(true);
    const known = await ReviewUser.login(pin.trim());
    setBusy(false);
    if (known) router.refresh();
    else setError("Unknown pin.");
  };

  return (
    <div className="max-w-52">
      <TextBox.Form
        action="Enter"
        ready={pin.trim() !== ""}
        error={error}
        onSubmit={login}
      >
        <input
          className={TextBox.input}
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          placeholder="Enter your pin"
          aria-label="Pin"
          value={pin}
          onChange={(e) => {
            setPin(e.target.value);
            setError("");
          }}
        />
      </TextBox.Form>
    </div>
  );
}
