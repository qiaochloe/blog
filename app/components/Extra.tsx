import React from "react";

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
    <details className="my-4">
      <summary className="extra-summary">
        {typeof title === "string" ? renderInline(title) : title}
      </summary>
      <div className="extra-content mt-2 bg-neutral-100 px-4 py-2">
        {children}
      </div>
    </details>
  );
}
