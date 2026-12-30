import React from "react";
import { ChevronRight } from "lucide-react";

// Render inline markdown in a string: `code`, **bold**, *italic* / _italic_.
function renderInline(text: string): React.ReactNode[] {
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_)/g;
  return text.split(pattern).map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 1)
      return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 3)
      return <strong key={i}>{renderInline(part.slice(2, -2))}</strong>;
    if (
      ((part.startsWith("*") && part.endsWith("*")) ||
        (part.startsWith("_") && part.endsWith("_"))) &&
      part.length > 1
    )
      return <em key={i}>{renderInline(part.slice(1, -1))}</em>;
    return part;
  });
}

export function Extra({
  title,
  children,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <details className="group my-4">
      <summary className="extra-summary">
        <ChevronRight
          className="extra-chevron -ml-1 h-4 w-4 shrink-0 text-neutral-400 group-open:rotate-90"
          aria-hidden
        />
        <span>{typeof title === "string" ? renderInline(title) : title}</span>
      </summary>
      <div className="extra-content mt-2 bg-neutral-100 px-4 py-3">
        {children}
      </div>
    </details>
  );
}
