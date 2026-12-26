"use client";

// A gray box to type in. The action appears once there is something to send.
export default class TextBox {
  // The look of the input or textarea inside.
  static readonly input =
    "block w-full min-w-0 resize-none border-0 bg-transparent px-3 py-2 text-sm leading-relaxed outline-none placeholder:text-neutral-500 focus:ring-0";

  // A tall box keeps a line at the bottom for the action, so long text gets
  // the full width.
  static Form({
    action,
    ready,
    tall = false,
    error,
    onSubmit,
    children,
  }: {
    action: string;
    ready: boolean;
    tall?: boolean;
    error?: string | null;
    onSubmit: () => void;
    children: React.ReactNode;
  }) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div
          className={`flex items-end rounded-md bg-[var(--fill,var(--color-neutral-100))] ${tall ? "flex-col" : ""}`}
        >
          {children}
          {(ready || tall) && (
            <button
              className={`shrink-0 cursor-pointer px-3 py-2 text-sm leading-relaxed text-neutral-600 hover:text-neutral-900 hover:underline ${ready ? "" : "invisible"}`}
            >
              {action}
            </button>
          )}
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </form>
    );
  }
}
