import type { Section } from "./sections";

// A pale box in a section's color, such as a thing to do or a novel. Boxes and
// buttons inside are white, since gray looks muddy on color.
export default function Panel({
  section,
  children,
}: {
  section: Section;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={section.label}
      className={`rounded-md px-5 py-4 [--fill:white] [--fill-hover:var(--color-neutral-100)] ${section.panel}`}
    >
      {children}
    </section>
  );
}
