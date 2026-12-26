import { parseHTML } from "linkedom";

export type Listing = {
  title: string;
  author: string;
  chapters: { title: string; url: string }[];
  // True when the chapters after these are paid.
  locked: boolean;
};

// A problem the reader should see, such as an unsupported site.
export class NovelError extends Error {}

// A website that novels are read from. Each site is one subclass. Only free
// chapters are listed, and only the hosts named here are ever fetched.
export abstract class NovelSource {
  // The address of a book's chapter list, or null if the link is not a book
  // on this site.
  abstract home(url: URL): string | null;

  protected abstract listing(page: Document, home: string): Listing;
  protected abstract paragraphs(page: Document): string[];

  static readonly headers = {
    "User-Agent": "Mozilla/5.0 (compatible; personal reader)",
  };

  // The source and chapter list address for a pasted link.
  static find(link: string): { source: NovelSource; home: string } {
    let url: URL;
    try {
      url = new URL(link.trim());
    } catch {
      throw new NovelError("That is not a link.");
    }
    for (const source of sources) {
      const home = source.home(url);
      if (home) return { source, home };
    }
    throw new NovelError(`Books on ${url.hostname} are not supported yet.`);
  }

  static async page(url: string): Promise<Document> {
    const res = await fetch(url, {
      headers: NovelSource.headers,
      signal: AbortSignal.timeout(20000),
    }).catch(() => null);
    if (!res?.ok) {
      throw new NovelError(
        `The novel site did not respond. ${res ? `Status ${res.status}.` : ""}`,
      );
    }
    const bytes = await res.arrayBuffer();
    // Older sites use GBK and only say so inside the page.
    const head = new TextDecoder("latin1").decode(bytes.slice(0, 3000));
    const charset = /charset=["']?gb/i.test(head) ? "gb18030" : "utf-8";
    return parseHTML(new TextDecoder(charset).decode(bytes)).document as any;
  }

  async book(home: string): Promise<Listing> {
    const listing = this.listing(await NovelSource.page(home), home);
    if (!listing.title) throw new NovelError("No book found at that link.");
    if (listing.chapters.length === 0) {
      throw new NovelError("This book has no free chapters.");
    }
    return listing;
  }

  async chapter(url: string): Promise<string[]> {
    const paragraphs = this.paragraphs(await NovelSource.page(url))
      .map(NovelSource.clean)
      .filter(Boolean);
    if (paragraphs.length === 0) {
      throw new NovelError("No text found in this chapter.");
    }
    return paragraphs;
  }

  static clean(text: string | null | undefined): string {
    return (text ?? "").replace(/[\s\u3000]+/g, " ").trim();
  }

  // Chapters up to the first paid one.
  static free(
    links: Element[],
    home: string,
    paid: (link: Element) => boolean,
  ): Pick<Listing, "chapters" | "locked"> {
    const end = links.findIndex(paid);
    const open = end < 0 ? links : links.slice(0, end);
    return {
      locked: end >= 0,
      chapters: open.map((link) => ({
        title: NovelSource.clean(link.textContent),
        url: new URL(link.getAttribute("href")!, home).href,
      })),
    };
  }
}

class Jjwxc extends NovelSource {
  home(url: URL) {
    const id = url.searchParams.get("novelid");
    const known = /^(www\.|m\.)?jjwxc\.net$/.test(url.hostname);
    return known && /^\d+$/.test(id ?? "")
      ? `https://www.jjwxc.net/onebook.php?novelid=${id}`
      : null;
  }

  protected listing(page: Document, home: string) {
    // Paid chapters have a rel attribute in place of a link. Removed chapters
    // have no link either and are skipped.
    const links = Array.from(page.querySelectorAll('tr[itemprop~="chapter"]'))
      .map((row) => row.querySelector('a[itemprop="url"]'))
      .filter((a): a is Element => a !== null)
      .filter((a) => a.hasAttribute("href") || a.hasAttribute("rel"));
    const free = NovelSource.free(links, home, (a) => !a.hasAttribute("href"));
    return {
      title: NovelSource.clean(
        page.querySelector('[itemprop="name"]')?.textContent,
      ),
      author: NovelSource.clean(
        page.querySelector('[itemprop="author"]')?.textContent,
      ),
      locked: free.locked,
      chapters: free.chapters.map((c) => ({
        ...c,
        url: c.url.replace(/^http:/, "https:"),
      })),
    };
  }

  // The text sits directly in one div, with br tags between lines.
  protected paragraphs(page: Document) {
    const body = page.querySelector("#paragraph_comment_content");
    return Array.from(body?.childNodes ?? [])
      .filter((node) => node.nodeType === 3)
      .map((node) => node.textContent ?? "");
  }
}

class K17 extends NovelSource {
  home(url: URL) {
    const id = url.pathname.match(/^\/(?:book|list|chapter)\/(\d+)/)?.[1];
    return url.hostname === "www.17k.com" && id
      ? `https://www.17k.com/list/${id}.html`
      : null;
  }

  protected listing(page: Document, home: string) {
    const links = Array.from(page.querySelectorAll('a[href^="/chapter/"]'));
    return {
      title: NovelSource.clean(page.querySelector("h1")?.textContent),
      author: NovelSource.clean(page.querySelector(".Author a")?.textContent),
      ...NovelSource.free(links, home, (a) => !!a.querySelector(".vip")),
    };
  }

  // The last line is an ad for the site.
  protected paragraphs(page: Document) {
    return Array.from(page.querySelectorAll(".readAreaBox .p > p"))
      .map((p) => p.textContent ?? "")
      .filter((text) => !text.includes("本书首发来自17K小说网"));
  }
}

class Zongheng extends NovelSource {
  home(url: URL) {
    const known = /^(www|book|read|huayu)\.zongheng\.com$/.test(url.hostname);
    const id = url.pathname.match(
      /^\/(?:book|detail|showchapter|chapter)\/(\d+)/,
    )?.[1];
    return known && id
      ? `https://book.zongheng.com/showchapter/${id}.html`
      : null;
  }

  protected listing(page: Document, home: string) {
    const links = Array.from(page.querySelectorAll('li a[href*="/chapter/"]'));
    return {
      title: NovelSource.clean(page.querySelector("h1")?.textContent),
      author: NovelSource.clean(
        page.querySelector(".book-meta a")?.textContent,
      ),
      ...NovelSource.free(links, home, (a) =>
        a.closest("li")!.classList.contains("vip"),
      ),
    };
  }

  protected paragraphs(page: Document) {
    return Array.from(page.querySelectorAll(".content p")).map(
      (p) => p.textContent ?? "",
    );
  }
}

const sources: NovelSource[] = [new Jjwxc(), new K17(), new Zongheng()];
