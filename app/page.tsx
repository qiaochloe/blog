import Link from "next/link";
import MarkdownIt from "markdown-it";
import { ChevronRight } from "lucide-react";
import { getPosts } from "app/posts";
import { formatDate } from "app/utils";

const moreLink =
  "group mt-2 inline-flex items-center text-sm text-neutral-600 hover:text-neutral-900";
const chevron = "transition-transform group-hover:translate-x-0.5";

export default function Page() {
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
    <section className="px-2">
      <h1 className="text-3xl font-semibold tracking-tight">Chloe Qiao</h1>

      <div className="content mt-6">
        <p>
          Hi! I am a student at Brown University studying computer science. I am
          particularly interested in computer networks, operating systems, and
          compilers.
        </p>
        <p className="mt-4">
          In my free time, I like to <Link href="/fiction">read</Link>,{" "}
          <Link href="/writings">write</Link>, and go{" "}
          <Link href="/climbing">climbing</Link>. I also help run{" "}
          <a href="https://brownpuzzlehunt.com/">Brown Puzzlehunt</a>.
        </p>
        <p className="mt-4">
          To see what I am up to currently, read my{" "}
          <Link href="/now">now page</Link>. For everything I&apos;ve (ever)
          been up to, see the <Link href="/eibut">EIBUT</Link> page.
        </p>
        <p className="mt-4">
          Brown students might find my{" "}
          <Link href="/courses">course reviews</Link> useful.
        </p>
      </div>

      <h2 className="mt-12 mb-4 text-lg font-semibold tracking-tight">
        Recent Writing
      </h2>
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
        <ChevronRight size={14} className={chevron} />
      </Link>
    </section>
  );
}
