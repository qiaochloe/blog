// The look of a button or a link that acts like one. A colored panel sets
// --fill to white, and it is gray elsewhere.
export default class Button {
  static readonly style =
    "rounded-md bg-[var(--fill,var(--color-neutral-100))] px-3 py-1 text-sm hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[var(--fill,var(--color-neutral-100))]";
}
