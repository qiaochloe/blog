import Link from "next/link";
import MarkdownIt from "markdown-it";
import { ChevronRight } from "lucide-react";
import { Suspense } from "react";
import { getPosts } from "app/posts";
import { formatDate } from "app/utils/format";
import { Post, PostsList } from "app/writings/PostsList";
import { projects } from "app/eibut/data";
import ProjectList from "app/eibut/ProjectList";
import Review from "app/review/Review";
import { ReviewCards } from "app/data/review";

const moreLink =
  "group mt-2 inline-flex items-center text-sm text-neutral-600 hover:text-neutral-900";

const externalLinks: Post[] = [
  {
    data: {
      title: "2025 Brown Puzzle Hunt wrapup",
      summary: "Tech wrapup of 2025 BPH",
      publishedAt: new Date("2025-04-30"),
      tags: ["hobby"],
      isExternalLink: true,
    },
    slug: "https://2025.brownpuzzlehunt.com/wrapup",
    content: "",
  },
];

// Dynamic parts that the page .mdx files use as JSX.
export default class PageParts {
  static RecentWritings() {
    const md = new MarkdownIt();
    const posts = getPosts()
      .map((post) => ({
        ...post,
        recentDate: post.data.updatedAt ?? post.data.publishedAt,
      }))
      .filter((post) => post.recentDate != null)
      .sort((a, b) => b.recentDate!.getTime() - a.recentDate!.getTime())
      .slice(0, 5);

    return (
      <>
        {posts.map((post) => (
          <div key={post.slug} className="flex justify-between gap-x-4 pb-1">
            <Link href={`/${post.slug}`}>
              <span
                className="text-neutral-900 font-medium tracking-tight hover:underline"
                dangerouslySetInnerHTML={{
                  __html: md.renderInline(post.data.title ?? post.slug),
                }}
              />
            </Link>
            <span className="text-neutral-500 tracking-tight text-sm shrink-0">
              {formatDate(post.recentDate!)}
            </span>
          </div>
        ))}
        <Link href="/writings" className={moreLink}>
          All writings
          <ChevronRight
            size={14}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </>
    );
  }

  static AllWritings() {
    // Notes show up in the list under a tag for their kind.
    const posts = getPosts().map((post) => ({
      ...post,
      data: {
        ...post.data,
        tags: post.data.kind
          ? [...(post.data.tags ?? []), post.data.kind]
          : post.data.tags,
      },
    }));
    return (
      <Suspense>
        <PostsList allPosts={[...posts, ...externalLinks]} />
      </Suspense>
    );
  }

  static Projects() {
    return <ProjectList.List projects={projects} />;
  }

  static Review() {
    return <Review cards={ReviewCards.all} />;
  }
}
