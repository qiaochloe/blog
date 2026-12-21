import { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomMDX } from "app/components/Mdx";
import { TableOfContents } from "app/components/TableOfContents";
import { TocPortal } from "app/components/TocPortal";
import { Sidenotes } from "app/components/Sidenotes";
import { MobileFootnotes } from "app/components/MobileFootnotes";
import { PrintView } from "app/components/PrintView";
import { getPostsWithDrafts } from "app/posts";
import { formatDate } from "app/utils/format";
import { preprocessGfmTables } from "app/utils/gfm-tables";
import { preprocessFootnotes } from "app/utils/footnotes";
import { preprocessHighlightMarker } from "app/utils/highlight-marker";
import { extractHeadings } from "app/utils/headings";
import { baseUrl } from "app/sitemap";
import MarkdownIt from "markdown-it";

// This page is just for generating the markdown files in the `app/markdown` directory.

export async function generateStaticParams() {
  let posts = getPostsWithDrafts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostsWithDrafts().find((post) => post.slug === slug);
  if (!post) return {};

  const title = post.data.title ?? post.slug ?? "Untitled";
  const description = post.data.summary ?? "";
  const publishedAt = post.data.publishedAt;
  const ogImage = `${baseUrl}/og?title=${encodeURIComponent(title)}`;

  return {
    title,
    description,
    ...(post.draft && { robots: { index: false } }),
    openGraph: {
      title,
      description,
      type: "article",
      ...(publishedAt && { publishedTime: publishedAt.toISOString() }),
      url: `${baseUrl}/${post.slug}`,
      images: [
        {
          url: ogImage,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const md = new MarkdownIt();

  const { slug } = await params;
  let post = getPostsWithDrafts().find((post) => post.slug === slug);

  if (!post) {
    notFound();
  }

  const title = post.data.title ?? post.slug ?? "Untitled";
  const headings = extractHeadings(post.content);
  const showToc = headings.length >= 1;
  const hasFootnotes = /\[\^[^\]]+\]/.test(post.content);
  const processedContent = preprocessFootnotes(
    preprocessHighlightMarker(preprocessGfmTables(post.content)),
  );
  const isNotes = Boolean(post.data.kind);

  const headerContent = (
    <>
      <h1
        className="title font-semibold text-2xl tracking-tight"
        style={isNotes ? undefined : { fontFamily: "var(--font-figtree)" }}
      >
        <div
          dangerouslySetInnerHTML={{
            __html: md.renderInline(title),
          }}
        />
      </h1>
      {!isNotes && (
        <div className="mt-2 mb-8 text-sm text-neutral-600">
          {post.data.publishedAt && (
            <p>Published {formatDate(post.data.publishedAt)}</p>
          )}
          {post.data.updatedAt && (
            <p>Updated {formatDate(post.data.updatedAt)}</p>
          )}
        </div>
      )}
    </>
  );

  const bodyContent = (
    <article className={isNotes ? undefined : "prose"}>
      <CustomMDX source={processedContent} />
    </article>
  );

  return (
    <section>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Blogposting",
            headline: title,
            ...(post.data.publishedAt && {
              datePublished: post.data.publishedAt.toISOString(),
            }),
            ...(post.data.updatedAt && {
              dateModified: post.data.updatedAt.toISOString(),
            }),
            description: post.data.summary ?? "",
            image: `/og?title=${encodeURIComponent(title)}`,
            url: `${baseUrl}/${post.slug}`,
            author: {
              "@type": "Person",
              name: "Chloe Qiao",
            },
          }),
        }}
      />
      {showToc && <TocPortal headings={headings} />}
      {hasFootnotes && <Sidenotes />}
      {hasFootnotes && <MobileFootnotes />}
      <PrintView />
      <div className="post-body min-w-0 max-w-xl overflow-x-hidden px-2">
        <div className={isNotes ? "prose-notes" : undefined}>
          {headerContent}
        </div>
        {showToc && <TableOfContents headings={headings} variant="mobile" />}
        <div className={isNotes ? "prose-notes" : undefined}>{bodyContent}</div>
      </div>
    </section>
  );
}
