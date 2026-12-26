// Which layout a page gets from its path.
export class PagePath {
  static readonly narrow = new Set(["writings", "now", "rss", "eibut"]);

  // Posts and daily pages have wide margins for side content. Other pages are
  // one narrow column.
  static hasMargins(pathname: string): boolean {
    const segments = pathname.split("/").filter(Boolean);
    if (PagePath.isDaily(pathname)) return true;
    return segments.length === 1 && !PagePath.narrow.has(segments[0]);
  }

  static isDaily(pathname: string): boolean {
    return pathname.split("/")[1] === "daily";
  }
}
