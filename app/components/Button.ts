// The look of a button or a link that acts like one. A colored panel sets
// --fill to white and --fill-hover to a light gray. It is gray elsewhere.
export default class Button {
  private static readonly base =
    "rounded-md bg-[var(--fill,var(--color-neutral-100))] text-sm hover:bg-[var(--fill-hover,var(--color-neutral-200))] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[var(--fill,var(--color-neutral-100))]";

  static readonly style = `${Button.base} px-3 py-1`;

  // Sits in a row of text. The left margin lines its label up with text below.
  static readonly inline = `${Button.base} -ml-2 px-2 py-0.5`;
}
