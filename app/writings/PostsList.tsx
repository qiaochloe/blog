"use client";
import { useState, useMemo } from "react";
import { formatDate } from "app/utils/format";
import SmartLink from "app/components/SmartLink";
import MarkdownIt from "markdown-it";
import { ExternalLink, Calendar, ArrowDownAZ, Star } from "lucide-react";

// Props passed to PostLists
export type Post = {
  data: {
    [key: string]: any;
  };
  slug: string;
  content: string;
};

type PostsListProps = {
  allPosts: Post[];
};

// Tags
type Tag = "hobby" | "advice" | "reflection" | "course" | "book" | "topic";
const defaultTags: Tag[] = ["hobby", "advice", "reflection"];
const noteTags: Tag[] = ["course", "book", "topic"];

const tagLabel: Record<Tag, string> = {
  hobby: "Hobby",
  advice: "Advice",
  reflection: "Reflection",
  course: "Course",
  book: "Book",
  topic: "Topic",
};

const tagTextColor: Record<Tag, string> = {
  hobby: "text-tuscan-sun-800",
  advice: "text-maximum-blue-800",
  reflection: "text-sap-green-800",
  course: "text-slate-blue-800",
  book: "text-new-york-pink-800",
  topic: "text-tangerine-800",
};

const tagBGColor: Record<Tag, string> = {
  hobby: "bg-tuscan-sun-100",
  advice: "bg-maximum-blue-100",
  reflection: "bg-sap-green-100",
  course: "bg-slate-blue-100",
  book: "bg-new-york-pink-100",
  topic: "bg-tangerine-100",
};

const tagDotColor: Record<Tag, string> = {
  hobby: "bg-tuscan-sun-300",
  advice: "bg-maximum-blue-300",
  reflection: "bg-sap-green-300",
  course: "bg-slate-blue-300",
  book: "bg-new-york-pink-300",
  topic: "bg-tangerine-300",
};

const tagStarColor: Record<Tag, string> = {
  hobby: "text-tuscan-sun-300",
  advice: "text-maximum-blue-300",
  reflection: "text-sap-green-300",
  course: "text-slate-blue-300",
  book: "text-new-york-pink-300",
  topic: "text-tangerine-300",
};

export function PostsList({ allPosts }: PostsListProps) {
  // SORT
  const [sort, setSort] = useState<string>("chrono");

  const toggleSort = () => {
    const sortOrder = ["chrono", "alpha"];
    const index = sortOrder.indexOf(sort);
    const nextIndex = (index + 1) % sortOrder.length;
    const newSort = sortOrder[nextIndex];
    setSort(newSort);
  };

  // TAGS
  // Clicking a tag shows only that tag. Clicking it again shows everything.
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);

  const toggleTag = (tag: Tag) => {
    setSelectedTag(selectedTag === tag ? null : tag);
  };

  // Filtered and sorted posts
  const currPosts = useMemo(() => {
    const alphaSort = (a: Post, b: Post) => {
      const aNormalized = (a.data.title ?? "").replace(/^[_*~`]+/, "").trim();
      const bNormalized = (b.data.title ?? "").replace(/^[_*~`]+/, "").trim();
      return aNormalized.localeCompare(bNormalized);
    };
    const chronoSort = (a: Post, b: Post) => {
      const aDate = a.data.updatedAt ?? a.data.publishedAt;
      const bDate = b.data.updatedAt ?? b.data.publishedAt;
      return (bDate?.getTime() ?? 0) - (aDate?.getTime() ?? 0);
    };

    return allPosts
      .filter((post) => {
        // Posts without tags stay hidden
        if (!post.data.tags?.length) return false;
        return selectedTag === null || post.data.tags.includes(selectedTag);
      })
      .sort(sort === "alpha" ? alphaSort : chronoSort);
  }, [sort, selectedTag]);

  const pinnedPosts = currPosts.filter((post) => post.data.pinned);
  const otherPosts = currPosts.filter((post) => !post.data.pinned);

  // For titles
  const md = new MarkdownIt();

  return (
    <div className="w-full">
      <div className="flex justify-between pt-2 pb-1 align-bottom gap-x-2">
        <div className="flex flex-wrap">
          {defaultTags.map((tag: Tag) => (
            <button
              key={tag}
              className={`${tagBGColor[tag]} ${tagTextColor[tag]} border-2 ${
                selectedTag === tag ? "border-current" : "border-transparent"
              } text-sm font-medium m-1 first:ml-0 px-2.5 py-0.5 rounded-full cursor-pointer`}
              onClick={() => toggleTag(tag)}
            >
              {tagLabel[tag]}
            </button>
          ))}
        </div>
        <div
          className="size-6 px-1 py-1 m-1 bg-kobicha-100 rounded-lg text-kobicha-700 flex items-center justify-center cursor-pointer transition"
          onClick={toggleSort}
        >
          {sort === "alpha" ? (
            <ArrowDownAZ className="size-4" />
          ) : (
            <Calendar className="size-4" />
          )}
        </div>
      </div>
      <div className="flex flex-wrap pb-4">
        {noteTags.map((tag: Tag) => (
          <button
            key={tag}
            className={`${tagBGColor[tag]} ${tagTextColor[tag]} border-2 ${
              selectedTag === tag ? "border-current" : "border-transparent"
            } text-sm font-medium m-1 first:ml-0 px-2.5 py-0.5 rounded-full cursor-pointer`}
            onClick={() => toggleTag(tag)}
          >
            {tagLabel[tag]}
          </button>
        ))}
      </div>

      {pinnedPosts.length > 0 && (
        <section className="pb-4">
          <h3 className="text-sm font-medium text-neutral-500 pb-1">Pinned</h3>
          {pinnedPosts.map((post) => (
            <PostRow key={post.slug} post={post} md={md} />
          ))}
        </section>
      )}
      <section>
        {pinnedPosts.length > 0 && (
          <h3 className="text-sm font-medium text-neutral-500 pb-1">All</h3>
        )}
        {otherPosts.map((post) => (
          <PostRow key={post.slug} post={post} md={md} />
        ))}
      </section>
    </div>
  );
}

function PostRow({ post, md }: { post: Post; md: MarkdownIt }) {
  return (
    <div className="grid grid-cols-[25px_1fr] sm:grid-cols-[25px_1fr_4em] py-2 gap-x-3">
      <div className="flex space-x-1 items-center justify-end">
        {post.data.tags.map((tag: Tag) =>
          post.data.pinned ? (
            <Star
              key={`${post.slug}-${tag}`}
              className={`size-3 fill-current ${tagStarColor[tag]}`}
            />
          ) : (
            <div
              key={`${post.slug}-${tag}`}
              className={`rounded-sm size-2 ${tagDotColor[tag]}`}
            />
          ),
        )}
      </div>
      <h2>
        <SmartLink
          href={post.data.isExternalLink ? post.slug : `/${post.slug}`}
          className="text-neutral-900 tracking-tight inline-flex hover:underline space-x-1"
        >
          <div
            dangerouslySetInnerHTML={{
              __html: md.renderInline(post.data.title ?? post.slug),
            }}
          />{" "}
          {post.data.isExternalLink && (
            <ExternalLink className="size-3 text-neutral-500" />
          )}
        </SmartLink>
      </h2>
      <p className="text-neutral-600 tracking-tight text-sm hidden sm:block">
        {formatDate(post.data.updatedAt ?? post.data.publishedAt)}
      </p>
      <div></div>
      <p className="text-neutral-600 text-sm my-1">{post.data.summary ?? ""}</p>
      <div></div>
    </div>
  );
}
