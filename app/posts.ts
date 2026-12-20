import path from "path";
import matter from "gray-matter";

type Frontmatter = {
  title?: string;
  summary?: string;
  publishedAt?: Date;
  updatedAt?: Date;
  tags?: string[];
  kind?: "course" | "book" | "topic";
  pinned?: boolean;
};

type Post = {
  data: Frontmatter;
  slug: string;
  content: string;
  draft: boolean;
};

// Importing through Turbopack puts the files in the module graph,
// so editing a post triggers Fast Refresh in dev.
const files = import.meta.glob("./markdown/*.{md,mdx}", {
  query: "?raw",
  eager: true,
}) as Record<string, { default: string }>;

// Drafts are rendered at their own URL but left out of every list.
const draftFiles = import.meta.glob("./markdown/drafts/*.{md,mdx}", {
  query: "?raw",
  eager: true,
}) as Record<string, { default: string }>;

function getMDXData(
  files: Record<string, { default: string }>,
  draft: boolean,
): Post[] {
  const fileData = Object.entries(files).map(([fileName, mod]) => {
    const { data, content } = matter(mod.default);
    const frontmatter = data as Frontmatter;
    const slug = path.basename(fileName, path.extname(fileName));

    const rawPublished = frontmatter.publishedAt;
    const publishedAt =
      rawPublished != null && String(rawPublished).trim() !== ""
        ? rawPublished instanceof Date
          ? rawPublished
          : new Date(rawPublished as string | number)
        : undefined;
    const updatedAt = data.updatedAt ? new Date(data.updatedAt) : undefined;
    const validPublished =
      publishedAt != null && Number.isFinite(publishedAt.getTime())
        ? publishedAt
        : undefined;
    const validUpdated =
      updatedAt != null && Number.isFinite(updatedAt.getTime())
        ? updatedAt
        : undefined;
    return {
      data: {
        ...frontmatter,
        publishedAt: validPublished,
        updatedAt: validUpdated,
      },
      slug,
      content,
      draft,
    };
  });

  return fileData;
}

export function getPosts(): Post[] {
  return getMDXData(files, false);
}

// Published posts plus drafts, for rendering pages only.
export function getPostsWithDrafts(): Post[] {
  return [...getPosts(), ...getMDXData(draftFiles, true)];
}
