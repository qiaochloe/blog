"use client";

import { useState } from "react";
import TextBox from "app/components/TextBox";
import { ReviewUser } from "./ReviewUser";

// Asks for a pin, then shows the page that was asked for. The fields are marked
// as a sign in so password managers offer to save and fill the pin.
export default function PinForm() {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const login = async () => {
    if (!pin.trim() || busy) return;
    setBusy(true);
    const known = await ReviewUser.login(pin.trim());
    setBusy(false);
    // A full load, since browsers offer to save a password when the page changes.
    if (known) window.location.reload();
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
        {/* Password managers want a name to save the pin under. */}
        <input
          className="sr-only"
          name="username"
          autoComplete="username"
          tabIndex={-1}
          aria-hidden
          readOnly
          value="Daily"
        />
        <input
          className={TextBox.input}
          type="password"
          name="password"
          inputMode="numeric"
          autoComplete="current-password"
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
