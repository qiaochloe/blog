import fs from "fs";
import path from "path";
import { CustomMDX } from "app/components/mdx";
import PageParts from "app/components/PageParts";

// Renders app/pages/<name>.mdx as a whole page.
export default function PageMarkdown({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  const source = fs.readFileSync(
    path.join(process.cwd(), "app/pages", `${name}.mdx`),
    "utf8",
  );
  return (
    <section className={`content px-2 ${className}`}>
      <CustomMDX source={source} components={{ PageParts }} />
    </section>
  );
}
