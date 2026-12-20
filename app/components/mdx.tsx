import React from "react";
import Link from "next/link";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import rehypeHighlight from "rehype-highlight";
import remarkComment from "remark-comment";
import "highlight.js/styles/github.css";

import "katex/dist/katex.min.css";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ModalImage } from "./ModalImage";
import Fiction from "./Fiction";
import Nonfiction from "./Nonfiction";

import {
  PuzzlethonHinting,
  PuzzlethonMap,
  PuzzlethonCarberry,
} from "./Puzzlethon";
import { KahnAlgorithmDemo } from "./KahnAlgorithmDemo";
import { DFSTopoSortDemo } from "./DFSTopoSortDemo";
import { DijkstraDemo } from "./DijkstraDemo";
import { BellmanFordDemo } from "./BellmanFordDemo";
import ClimbingCalendar from "./ClimbingCalendar";
import { Extra } from "./Extra";
import { UVMappingDemo } from "./UVMappingDemo";
import { TriangleFilterDemo } from "./TriangleFilterDemo";

function Table({ data }) {
  let headers = data.headers.map((header, index) => (
    <th key={index}>{header}</th>
  ));
  let rows = data.rows.map((row, index) => (
    <tr key={index}>
      {row.map((cell, cellIndex) => (
        <td key={cellIndex}>{cell}</td>
      ))}
    </tr>
  ));

  return (
    <table>
      <thead>
        <tr>{headers}</tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function CustomLink(props) {
  let href = props.href;
  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        {props.children}
      </Link>
    );
  }
  if (href.startsWith("#")) return <a {...props} />;
  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}

function slugify(str: React.ReactNode): string {
  if (str == null) return "";
  const s =
    typeof str === "string"
      ? str
      : Array.isArray(str)
        ? str.map(slugify).join("-")
        : typeof str === "object" &&
            "props" in str &&
            str.props?.children != null
          ? slugify((str as React.ReactElement).props.children)
          : String(str);
  return s
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/&/g, "-and-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

function createHeading(level) {
  const Heading = ({ children }: { children?: React.ReactNode }) => {
    const slug = slugify(children ?? "") || "section";
    return React.createElement(
      `h${level}`,
      { id: slug },
      [
        React.createElement("a", {
          href: `#${slug}`,
          key: `link-${slug}`,
          className: "anchor",
        }),
      ],
      children,
    );
  };

  Heading.displayName = `Heading${level}`;

  return Heading;
}

// remark-gfm is not used, so render "[ ]" and "[x]" list items as checkboxes.
function ListItem({ children, ...props }) {
  const items = React.Children.toArray(children);
  const first = items[0];
  const match =
    typeof first === "string" ? first.match(/^\[( |x)\]\s+/i) : null;
  if (!match) return <li {...props}>{children}</li>;
  return (
    <li
      {...props}
      className="task-list-item"
      style={{ listStyle: "none", marginLeft: "-1.5rem" }}
    >
      <input
        type="checkbox"
        checked={match[1] !== " "}
        disabled
        readOnly
        style={{ marginRight: "0.5rem" }}
      />
      {[(first as string).slice(match[0].length), ...items.slice(1)]}
    </li>
  );
}

let components = {
  li: ListItem,
  h1: createHeading(1),
  h2: createHeading(2),
  h3: createHeading(3),
  h4: createHeading(4),
  h5: createHeading(5),
  h6: createHeading(6),
  Image: ModalImage,
  img: ModalImage,
  a: CustomLink,
  Table,
  Fiction,
  Nonfiction,
  // Puzzlethon
  PuzzlethonHinting,
  PuzzlethonMap,
  PuzzlethonCarberry,
  // Algorithms
  KahnAlgorithmDemo,
  DFSTopoSortDemo,
  DijkstraDemo,
  BellmanFordDemo,
  ClimbingCalendar,
  Extra,
  // Graphics
  UVMappingDemo,
  TriangleFilterDemo,
};

export function CustomMDX(props) {
  return (
    <MDXRemote
      {...props}
      components={{ ...components, ...(props.components || {}) }}
      options={{
        mdxOptions: {
          rehypePlugins: [
            rehypeKatex,
            [rehypeHighlight, { ignoreMissing: true }],
          ],
          remarkPlugins: [remarkMath, remarkComment],
        },
      }}
    />
  );
}
