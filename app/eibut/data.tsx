import SmartLink from "app/components/SmartLink";
export type Project = {
  title: string;
  summary: React.ReactNode;
  report?: string;
  repo?: string;
  slides?: string;
  link?: string;
};

export const projects: Project[] = [
  {
    title: "bph-site",
    summary: (
      <>
        Most puzzlehunts use gph-site, whose WebSockets open too many database
        connections and crash the server under load. bph-site solves this by
        moving the WebSocket server out of the main application. It has been
        used by 6+ puzzlehunts and over 7,000 participants, including{" "}
        <SmartLink href="https://www.brownpuzzlehunt.com">Brown Puzzlehunt</SmartLink>,{" "}
        <SmartLink href="https://puzzlethon.brownpuzzleclub.com">Puzzlethon</SmartLink>,{" "}
        <SmartLink href="https://penchantpuzzlehunt.com">Penchant Hunt</SmartLink>, and{" "}
        <SmartLink href="https://www.mitmysteryhatch.com">MIT Mystery Hatch</SmartLink>.
      </>
    ),
    repo: "https://github.com/brown-puzzle-hq/bph-site",
    slides: "/projects/bph-site-slides.pdf",
  },
  {
    title: "Rust MIR-Level Integer Range Analysis",
    summary:
      "Range analysis proves what values an integer can take, which enables dead-code and redundant-code elimination. We extended the Rust compiler with a path-sensitive, intraprocedural analysis and a patcher that applies these optimizations.",
    repo: "https://github.com/qiaochloe/rust-range-analysis",
    report: "/projects/rust-mir-level-range-analysis.pdf",
  },
  {
    title: "Troubridge",
    summary:
      "Hot objects should be colocated for TLB locality and cold objects moved to cheaper far memory, but allocators do not know which is which. Troubridge extends TCMalloc to estimate an object’s access frequency from its call site before allocation.",
    report: "/projects/troubridge.pdf",
    repo: "https://github.com/qiaochloe/troubridge",
    slides: "/projects/troubridge-slides.pdf",
  },
  {
    title: "Common Course Containers",
    summary:
      "Courses often require their own containers, which costs storage and makes running several at once hard. We argue that multiple course environments can run in one shared container while staying isolated.",
    repo: "https://github.com/BrownCS/common-course-containers",
    link: "https://cs.brown.edu/about/system/course-tech/common-course-containers/",
    slides: "/projects/ccc-slides.pdf",
  },
  {
    title: "MIT Mystery Heist",
    summary: (
      <>
        I worked on the layout of the puzzle lists and added interactive story
        elements that appear throughout the heist.
      </>
    ),
    link: "http://mitmysteryhatch.com",
  },
  {
    title: "Puzzlethon 2025",
    summary: (
      <>
        I worked on Connections-inspired interactive puzzle called{" "}
        <SmartLink href="https://2025.puzzlethon.brownpuzzleclub.com/puzzle/the-moo-york-times">
          Moo York Times
        </SmartLink>
        .
      </>
    ),
    repo: "https://github.com/brown-puzzle-hq/2025-puzzlethon-site",
    link: "https://2025.puzzlethon.brownpuzzleclub.com",
  },
  {
    title: "Brown Puzzlehunt 2025",
    summary: (
      <>
        I built a{" "}
        <SmartLink href="https://2025.brownpuzzlehunt.com/puzzle">
          massive interactive map
        </SmartLink>{" "}
        and implemented the interactive puzzles{" "}
        <SmartLink href="https://2025.brownpuzzlehunt.com/puzzle/two-guards-two-doors">
          Two Guards, Two Doors
        </SmartLink>
        ;{" "}
        <SmartLink href="https://2025.brownpuzzlehunt.com/puzzle/two-guards-river">
          Two Guards, Two Doors, a Boat, a River, and a Cabbage
        </SmartLink>
        ; and{" "}
        <SmartLink href="https://2025.brownpuzzlehunt.com/puzzle/one-guard-screen">
          One Guard, Two Doors, and a Screen
        </SmartLink>
        .
      </>
    ),
    repo: "https://github.com/brown-puzzle-hq/2025-bph-site",
    link: "https://2025.brownpuzzlehunt.com/",
    report: "https://2025.brownpuzzlehunt.com/wrapup#section-13",
  },
  {
    title: "Puzzlethon 2024",
    summary: (
      <>
        I built a{" "}
        <SmartLink href="https://2024.puzzlethon.brownpuzzleclub.com/map">
          Fog of War map
        </SmartLink>{" "}
        and a jigzaw canvas for{" "}
        <SmartLink href="https://2024.puzzlethon.brownpuzzleclub.com/puzzle/carberry">
          Josiah Carberry, Ph.D.
        </SmartLink>{" "}
        and{" "}
        <SmartLink href="https://2024.puzzlethon.brownpuzzleclub.com/puzzle/carberry-2">
          Josiah Carberry, Ph.D., Ph.D.
        </SmartLink>
      </>
    ),
    link: "https://2024.puzzlethon.brownpuzzleclub.com",
    repo: "https://github.com/brown-puzzle-hq/2024-puzzlethon-site",
    report: "/puzzlethon-2024",
  },
  {
    title: "SAT Solver",
    summary:
      "I built a SAT solver which parses the DIMACS CNF format and solves it using the DPLL algorithm with two-watched literals.",
    report: "/projects/sat-solver.pdf",
  },
  {
    title: "TCP/IP Stack",
    summary: (
      <>
        We implemented the IP, UDP, and TCP protocols, along with RIP split
        horizon and poison reverse. Our design primarily used transmitters and
        receivers to handle packets internally.
      </>
    ),
  },
];
