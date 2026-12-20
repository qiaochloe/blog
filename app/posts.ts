import path from "path";
import matter from "gray-matter";

type Frontmatter = {
  title?: string;
  summary?: string;
  publishedAt?: Date;
  updatedAt?: Date;
  tags?: string[];
  pinned?: boolean;
};

type Post = {
  data: Frontmatter;
  slug: string;
  content: string;
};

// Importing through Turbopack puts the files in the module graph,
// so editing a post triggers Fast Refresh in dev.
const files = import.meta.glob("./markdown/*.{md,mdx}", {
  query: "?raw",
  eager: true,
}) as Record<string, { default: string }>;

function getMDXData(): Post[] {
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
    };
  });

  return fileData;
}

export function getPosts(): Post[] {
  return getMDXData();
}
