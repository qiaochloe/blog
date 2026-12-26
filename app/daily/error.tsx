"use client";

export default function Error({ retry }: { retry: () => void }) {
  return (
    <p className="px-2 text-sm text-red-600">
      Could not load.{" "}
      <button className="underline" onClick={() => retry()}>
        Try again
      </button>
    </p>
  );
}
