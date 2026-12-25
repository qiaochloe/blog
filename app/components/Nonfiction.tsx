"use client";

import Link from "next/link";
import MarkdownIt from "markdown-it";
import {
  BookComments,
  BookCovers,
  BookTitle,
  Shelf,
  ToReadList,
  UnreadStatus,
} from "./Shelf";
import { useState } from "react";

const tags = [
  "Computer science",
  "Mathematics",
  "Lifestyle",
  "Science",
  "Social science",
  "Biography",
] as const;
type Tag = (typeof tags)[number];

const tagCategories = ["subject"] as const;
type TagCategory = (typeof tagCategories)[number];
const categoryToTags: Record<TagCategory, Tag[]> = {
  subject: [
    "Computer science",
    "Mathematics",
    "Science",
    "Social science",
    "Lifestyle",
    "Biography",
  ],
};
const tagStyles: Record<Tag, string> = {
  "Computer science": "bg-maximum-blue-100 text-maximum-blue-800",
  Mathematics: "bg-slate-blue-100 text-slate-blue-800",
  Lifestyle: "bg-tuscan-sun-100 text-tuscan-sun-800",
  Science: "bg-new-york-pink-100 text-new-york-pink-800",
  "Social science": "bg-tangerine-100 text-tangerine-800",
  Biography: "bg-kobicha-100 text-kobicha-800",
};

const finishedDates = ["Middle school", "High school"] as const;

type FinishedDate = (typeof finishedDates)[number] | null;

type Book = {
  title: string;
  author?: string;
  finishedDate: FinishedDate | UnreadStatus | Date | null;
  href?: string;
  img?: string;
  tags?: Tag[];
  comments?: string;
};

// A stack of books shown as one entry with layered covers
type StackedBook = Omit<Book, "img"> & {
  imgs: string[];
};

const nonfiction: (Book | StackedBook)[] = [
  {
    title: "Math Girls Series",
    author: "Hiroshi Yuki",
    finishedDate: new Date("2026-12-24"),
    href: "https://bentobooks.com/mathgirls/",
    imgs: ["math-girls.jpg", "math-girls-2.jpg"],
    tags: ["Mathematics"],
    comments: `*Math Girls* is a series that I started in high school. I picked it up again recently because I felt it was time to regain some of my liking for math. This series follows a group of high school students as they talk about all sorts of interesting problems in math. (This setting is quite nostalgic for me.)

Even though the main characters are in high school, the mathematical concepts they cover reaches up to college level. The first book in the series covers recurrences and generating functions, and the second book covers groups and Fermat's Last Theorem (FLT).

The author emphasizes that very complex ideas are built from very simple ideas taught in grade school. The author also makes a lot of interesting connections *between* the fields of algebra, analysis, and geometry, and I really enjoy seeing the surprising things that pop out. For example, the author shows us that the statement "there are infinitely many primitive Pythagorean triples" is completely equivalent to the statement "there are infinitely many rational points on a unit circle."`,
  },
  {
    title: "Guns, Germs, and Steel",
    author: "Jared Diamond",
    finishedDate: "Reading",
    href: "https://www.goodreads.com/book/show/1842.Guns_Germs_and_Steel",
    img: "guns-germs-and-steel.jpg",
    tags: ["Social science"],
  },
  {
    title: "Talking to Strangers",
    author: "Malcolm Gladwell",
    finishedDate: new Date("2026-12-23"),
    href: "https://www.goodreads.com/book/show/43848929-talking-to-strangers",
    img: "talking-to-strangers.jpg",
    tags: ["Social science"],
    comments: `I originally thought that *Talking to Strangers* would be another self-help book about how to get along with people at a party. It's not. It's about how a myriad of police encounters go wrong because *we don't know how to talk to strangers*. 

The case studies covered span from from child sexual abuse to college rape cases to murder, suicide, and torture. I don't recommend reading this if you are in a poor mood.

The main ideas are:
- People have a tendency to default to the truth. This is good for society, actually.
- We tend to believe that someone's behavior represents how they feel on the inside. People are *not* transparent.
- People's behavior is highly tied to their context. For example, suicide is highly *coupled* to the method of suicide.
`,
  },
  {
    title: "Mathematics: Its Content, Methods and Meaning",
    author: "A. D. Aleksandrov, A. N. Kolmogorov and M. A. Lavrent'ev",
    finishedDate: "Reading",
    href: "https://www.goodreads.com/book/show/405880.Mathematics",
    img: "mathematics-its-content-methods-and-meaning.jpg",
    tags: ["Mathematics"],
  },
  {
    title: "Mathematics and Its History",
    author: "John Stillwell",
    href: "https://www.goodreads.com/book/show/58699943-mathematics-and-its-history-undergraduate-texts-in-mathematics-by-john",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "Algorithms for Optimization",
    author: "Mykel J. Kochenderfer and Tim A. Wheeler",
    href: "https://algorithmsbook.com/optimization",
    finishedDate: "To Read",
    tags: ["Computer science", "Mathematics"],
  },
  {
    title: "Structures: Or Why Things Don't Fall Down",
    author: "J.E. Gordon",
    href: "https://www.goodreads.com/book/show/245344.Structures",
    finishedDate: "To Read",
    tags: ["Science"],
  },
  {
    title: "Introduction to the Theory of Computation",
    author: "Michael Sipser",
    href: "https://math.mit.edu/~sipser/book.html",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "The Feynman Lectures on Physics",
    author: "Richard Feynman",
    href: "https://www.feynmanlectures.caltech.edu/",
    finishedDate: "To Read",
    tags: ["Science"],
  },
  {
    title: "The Theoretical Minimum",
    author: "Leonard Susskind",
    href: "https://theoreticalminimum.com/",
    finishedDate: "To Read",
    tags: ["Science"],
  },
  {
    title: "The Road to Reality",
    author: "Roger Penrose",
    href: "https://www.goodreads.com/book/show/1090599.The_Road_to_Reality",
    finishedDate: "To Read",
    tags: ["Science"],
  },
  {
    title: "How Life Works: A User's Guide to the New Biology",
    author: "Philip Ball",
    href: "https://www.goodreads.com/book/show/201036705-how-life-works",
    finishedDate: "To Read",
    tags: ["Science"],
  },
  {
    title: "The Rise and Fall of the Dinosaurs",
    author: "Steve Brusatte",
    href: "https://www.goodreads.com/book/show/35820369-the-rise-and-fall-of-the-dinosaurs",
    finishedDate: "To Read",
    tags: ["Science"],
  },
  {
    title: "Life as No One Knows It",
    author: "Sara Imari Walker",
    href: "https://www.goodreads.com/book/show/201751520-life-as-no-one-knows-it",
    finishedDate: "To Read",
    tags: ["Science"],
  },
  {
    title: "Systems Performance",
    author: "Brendan Gregg",
    href: "https://www.brendangregg.com/sysperfbook.html",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "Rust Atomics and Locks",
    author: "Mara Bos",
    href: "https://mara.nl/atomics/",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "Database Internals",
    author: "Alex Petrov",
    href: "https://www.databass.dev/",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "Engineering a Compiler",
    author: "Keith Cooper and Linda Torczon",
    href: "https://www.goodreads.com/book/show/60277251-engineering-a-compiler",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "Foundations of Computer Vision",
    author: "Antonio Torralba, Phillip Isola and William Freeman",
    href: "https://visionbook.mit.edu/",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "Software Engineering at Google",
    author: "Titus Winters, Tom Manshreck and Hyrum Wright",
    href: "https://abseil.io/resources/swe-book",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "Gödel, Escher, Bach",
    author: "Douglas Hofstadter",
    href: "https://www.goodreads.com/book/show/13424928-g-del-escher-bach",
    finishedDate: "To Read",
    tags: ["Computer science", "Mathematics"],
  },
  {
    title:
      "Alice's Adventures in a Differentiable Wonderland: A Primer on Designing Neural Networks (Volume I)",
    author: "Simone Scardapane",
    href: "https://www.sscardapane.it/alice-book/",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "Understanding Deep Learning",
    author: "Simon Prince",
    href: "https://udlbook.github.io/udlbook/",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "AI Engineering",
    author: "Chip Huyen",
    href: "https://github.com/chiphuyen/aie-book",
    finishedDate: "To Read",
    tags: ["Computer science"],
  },
  {
    title: "An Introduction to Statistical Learning",
    author: "Gareth James, Daniela Witten, Trevor Hastie and Robert Tibshirani",
    href: "https://www.statlearning.com/",
    finishedDate: "To Read",
    tags: ["Computer science", "Mathematics"],
  },
  {
    title:
      "Vector: A Surprising Story of Space, Time, and Mathematical Transformation",
    author: "Robyn Arianrhod",
    href: "https://www.goodreads.com/book/show/202104095-vector",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "An Invitation to Applied Category Theory",
    author: "Brendan Fong and David Spivak",
    href: "https://www.goodreads.com/book/show/43986191-an-invitation-to-applied-category-theory",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "The Symmetries of Things",
    author: "John Conway, Heidi Burgiel and Chaim Goodman-Strauss",
    href: "https://www.goodreads.com/book/show/2376525.The_Symmetries_of_Things",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "Fearless Symmetry",
    author: "Avner Ash and Robert Gross",
    href: "https://www.goodreads.com/book/show/4704800-fearless-symmetry",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "An Illustrated Theory of Numbers",
    author: "Martin Weissman",
    href: "https://www.goodreads.com/book/show/35088347-an-illustrated-theory-of-numbers",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "Visual Differential Geometry and Forms",
    author: "Tristan Needham",
    href: "https://www.goodreads.com/book/show/55836291-visual-differential-geometry-and-forms",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "Visual Group Theory",
    author: "Nathan Carter",
    href: "https://www.goodreads.com/book/show/7629307-visual-group-theory",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "Visual Complex Analysis",
    author: "Tristan Needham",
    href: "https://www.goodreads.com/book/show/149800.Visual_Complex_Analysis",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "Symmetry and the Monster",
    author: "Mark Ronan",
    href: "https://www.goodreads.com/book/show/16801205-symmetry-and-the-monster",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "Reverse Mathematics",
    author: "John Stillwell",
    href: "https://www.goodreads.com/book/show/35916403-reverse-mathematics",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "Solving Mathematical Problems: A Personal Perspective",
    author: "Terence Tao",
    href: "https://www.goodreads.com/book/show/265415.Solving_Mathematical_Problems",
    finishedDate: "To Read",
    tags: ["Mathematics"],
  },
  {
    title: "The WEIRDest People in the World",
    author: "Joseph Henrich",
    href: "https://www.goodreads.com/book/show/55037043-the-weirdest-people-in-the-world",
    finishedDate: "To Read",
    tags: ["Social science"],
  },
  {
    title: "The Art of Computer Programming",
    author: "Donald Knuth",
    finishedDate: "To Read",
    href: "https://www-cs-faculty.stanford.edu/~knuth/taocp.html",
    img: "the-art-of-computer-programming.jpg",
    tags: ["Computer science", "Mathematics"],
    comments:
      "I've been meaning to at least skim through TAOCP to get a sense of which topics I don't know about. I've also been meaning to do more programming-related mathematics, and also think a bit more deeply about how algorithms are implemented at a low level. Here are some interesting reflections on reading TAOCP: [\\[1\\]](https://commandlinefanatic.com/cgi-bin/showarticle.cgi?article=art055)[\\[2\\]](https://commandlinefanatic.com/cgi-bin/showarticle.cgi?article=art063)[\\[3\\]](https://commandlinefanatic.com/cgi-bin/showarticle.cgi?article=art070)",
  },
  {
    title: "The Art of Insight in Science and Engineering",
    author: "Sanjoy Mahajan",
    finishedDate: "To Read",
    href: "https://www.goodreads.com/book/show/22050657-the-art-of-insight-in-science-and-engineering",
    img: "the-art-of-insight-in-science-and-engineering.jpg",
    tags: ["Science"],
    comments: "I have also wanted to get better at making approximations.",
  },
  {
    title: "Overcoming Gravity",
    author: "Steven Low",
    finishedDate: new Date("2026-12-16"),
    href: "https://stevenlow.org/overcoming-gravity/",
    img: "overcoming-gravity.jpg",
    tags: ["Lifestyle"],
    comments:
      "A verifiable bible about body weight training and schedule-building. Has some good ideas, but I very much skimmed the relevant parts.",
  },
  {
    title: "Barking Up the Wrong Tree",
    author: "Eric Barker",
    finishedDate: "High school",
    href: "https://www.goodreads.com/book/show/31706504-barking-up-the-wrong-tree",
    img: "barking-up-the-wrong-tree.jpg",
    tags: ["Lifestyle"],
    comments:
      "If I had to recommend one self-help book, it would probably be this one. It introduces a lot of very interesting ideas about how genetics, environment, and mindset impacts success. I would say it has had a fairly large (subconscious) impact on me being the way I am now.",
  },
  {
    title: "Freakonomics, SuperFreakonomics, and Think Like a Freak",
    author: "Steven D. Levitt and Stephen J. Dubner",
    finishedDate: "Middle school",
    href: "https://www.freakonomics.com/books/",
    imgs: [
      "freakonomics.jpg",
      "superfreakonomics.jpg",
      "think-like-a-freak.jpg",
    ],
    tags: ["Social science"],
    comments:
      "When I read this back in high school, it convinced me for some time to try to become a economics professor. The authors are absolutely on-the-ground economists interested in uncovering the truth of things. The most interesting idea I read was how the drop in crime in the early 1990s could perhaps be attributed to the passing of *Roe v. Wade* leading to less children being born.",
  },
  {
    title: "The Almost Nearly Perfect People",
    author: "Michael Booth",
    finishedDate: "High school",
    href: "https://www.goodreads.com/book/show/18104725-the-almost-nearly-perfect-people",
    img: "the-almost-nearly-perfect-people.jpg",
    tags: ["Social science"],
    comments:
      "Many studies say that the Nordic countries regularly rank among the happiest countries in the world. This is a critique of those studies. Fairly good read if you are interested in comparative government and cultures.",
  },
  {
    title: "Fault Lines in the Constitution",
    author: "Cynthia Levinson and Sanford Levinson",
    finishedDate: "High school",
    href: "https://www.goodreads.com/book/show/34694734-fault-lines-in-the-constitution",
    img: "fault-lines-in-the-constitution.jpg",
    tags: ["Social science"],
    comments: "Very accessible reading of the U.S. Constitution.",
  },
  {
    title: "Outliers",
    author: "Malcolm Gladwell",
    finishedDate: "High school",
    href: "https://www.goodreads.com/book/show/3228917-outliers",
    img: "outliers.jpg",
    tags: ["Social science"],
    comments:
      "Like [*Barking Up the Wrong Tree*](#barking-up-the-wrong-tree), *Outliers* is a book about success. I remember it being pretty interesting, but it probably falls in the category of pop science.",
  },
  {
    title: "Surely You're Joking, Mr. Feynman!",
    author: "Richard P. Feynman",
    finishedDate: "High school",
    href: "https://www.goodreads.com/book/show/35167685-surely-you-re-joking-mr-feynman",
    img: "surely-youre-joking-mr-feynman.jpg",
    tags: ["Biography", "Science"],
    comments:
      "I am very glad to have read this. It's a story that really pulls you into the setting, and makes you dream about becoming a scientist or having the sheer curiosity that Feynman does.",
  },
  {
    title: "The Man Who Loved Only Numbers",
    author: "Paul Hoffman",
    finishedDate: "High school",
    href: "https://www.goodreads.com/book/show/714583.The_Man_Who_Loved_Only_Numbers",
    img: "the-man-who-loved-only-numbers.jpg",
    tags: ["Biography", "Mathematics"],
    comments:
      "A biography about Erdős. Probably what struck me most about this story was the extremely freedom in which he led his life, living out of his suitcase and couch-hopping from person to person.",
  },
  {
    title: "What If?",
    author: "Randall Munroe",
    finishedDate: "High school",
    href: "https://xkcd.com/what-if/",
    img: "what-if.jpg",
    tags: ["Science"],
    comments: "A very fun and wonderfully illustrated book about science.",
  },
  {
    title: "Come as You Are",
    author: "Emily Nagoski",
    finishedDate: new Date("2026-12-18"),
    href: "https://www.goodreads.com/book/show/22609341-come-as-you-are",
    img: "come-as-you-are.jpg",
    tags: ["Lifestyle"],
    comments: `Notes: [/come-as-you-are](/come-as-you-are)

*Come as You Are* is a book about women's sexuality. It's *really* good. I think you should read it even if you are not a woman, even if you and your partner have no problems with sexual functioning, and even if you find this topic terribly embarrassing. 

Beyond sex, this book is also about emotions. When I was younger, I didn't know how to really deal with my emotions of stress, frustration, or meta-anger. I wish I had read this book sooner; it would have saved me a lot of unhappiness.
`,
  },
  {
    title: "Learn Rust in a Month of Lunches",
    author: "Dave Macleod",
    href: "https://www.manning.com/books/learn-rust-in-a-month-of-lunches",
    img: "learn-rust-in-a-month-of-lunches.jpeg",
    tags: ["Computer science"],
    finishedDate: new Date("2024-09-23"),
    comments: `Background: I've failed to learn Rust from the [Book](https://rust-book.cs.brown.edu/) many times before college. The main problem was that I didn't have the computer systems background to understand Rust's design choices at that time. To put it bluntly, you need to know how memory allocation works.

This book is a very gentle introduction to Rust. I was reading this over the summer, so I appreciate that every chapter is lightweight. You can definitely read a chapter every day in the beginning (maybe a chapter every three days later on).

Further, everything in this book is immediately practical. In addition to common language features, the book gives you a tour of Rust tooling and the most popular crates as well. I felt ready to write a [complex, multithreaded program](/eibut#tcp/ip-stack) after reading it.`,
  },
  {
    title: "Outlive: The Science & Art of Longetivity",
    author: "Peter Attia",
    href: "https://peterattiamd.com/outlive/",
    img: "outlive.jpeg",
    tags: ["Lifestyle"],
    finishedDate: new Date("2025-07-25"),
    comments: `Notes: [/outlive](/outlive)

I heard a few people raving about *Outlive* online before I finally picked it up. It lived up to expectations--I've since completely changed my attitude toward exercise and health, and have started lifting weights and running in Zone 2. Strongly recommend as a practical introduction to health and wellbeing.`,
  },
  {
    title: "Algorithms",
    author: "Jeff Erickson",
    tags: ["Computer science"],
    href: "https://jeffe.cs.illinois.edu/teaching/algorithms",
    img: "algorithms-erickson.jpeg",
    finishedDate: new Date("2023-07-21"),
    comments: `A lucid and sometimes funny introduction to algorithms. Topics include: recursion, backtracking, dynamic programming, greedy algorithms, graph algorithms, minimum spanning trees, shortest paths, maximum flows & minimum cuts, and NP-hardness.

Aesthetic review: the diagrams are clear and there is clean use of color. The footnotes are hilarious.`,
  },
  {
    title: "Crafting Interpreters",
    author: "Bob Nystrom",
    href: "https://craftinginterpreters.com",
    img: "crafting-interpreters.jpeg",
    tags: ["Computer science"],
    finishedDate: "High school",
    comments: `A practical introduction to creating interpreters and compilers in Java and C. I only wish that it had used pattern-matching and not the visitor design pattern, but this is a language issue.

Aesthetic review: beautifully hand-drawn diagrams, useful sidenotes, and a fantastic color palette. Clearly made with love.`,
  },
  {
    title: "Operating Systems: Three Easy Pieces",
    author: "Remzi H. Arpaci-Dusseau and Andrea C. Arpaci-Dusseau",
    href: "http://pages.cs.wisc.edu/~remzi/OSTEP",
    img: "ostep.jpeg",
    tags: ["Computer science"],
    finishedDate: new Date("2026-12-18"),
    comments: `The best book I have ever read about operating systems. I keep returning to it time after time.

In particular, it's great at explaining the background and design tradeoffs in virtual memory and filesystems. It is also extremely digestable with short chapters (51 over the course of 700 pages). Would help to have some background in computer systems and C programming.

Aesthetic review: nicely typeset and funny in an off-beat way. I think that the crux questions are pedagogically very effective.`,
  },
  {
    title: "Salt, Fat, Acid, Heat",
    author: "Samin Nosrat",
    href: "https://www.saltfatacidheat.com/",
    img: "sfah.jpeg",
    tags: ["Lifestyle"],
    finishedDate: new Date("2024-08-01"),
    comments: `Notes: [/salt-fat-acid-heat](/salt-fat-acid-heat)

A lot of books about cooking are overly practical: just lists upon lists of recipes and ingredients, interspaced between page-size spreads of delicious food. This makes it difficult to develop a mental framwork for cooking. What is the purpose of vinegar and baking soda? Why do you add oil to salads and cakes?

This books explains these critical components systematically. It's helped me a lot with identifying what makes food taste good. (I also immediately notice when something is undersalted.) Highly recommend.`,
  },
  {
    title: "9 Out of 10 Climbers Make the Same Mistakes",
    author: "Dave MacLeod",
    href: "https://www.goodreads.com/book/show/7489836-9-out-of-10-climbers-make-the-same-mistakes",
    img: "nine-out-of-ten-climbers.jpg",
    tags: ["Lifestyle"],
    finishedDate: new Date("2025-12-14"),
    comments:
      "This book is as good as everyone says it is. You can read it over and over again and still learn something new. Although it covers all aspects of climbing, I think its strongest point is its focus on the psyche (rather than strength or technique).",
  },
  {
    title: "The Good Life",
    author: "Robert Waldinger and Marc Schulz",
    href: "https://the-good-life-book.com/",
    img: "the-good-life.jpg",
    tags: ["Lifestyle"],
    finishedDate: new Date("2023-07-11"),
    comments:
      "One of the seminal books on happiness, based on one of the world's longest scientific studies of happiness. The main idea is very simple: relationships are important, and you need to apply curiousity and attention to nurture them.",
  },
  {
    title: "Beastmaking",
    author: "Ned Feehally",
    href: "https://www.goodreads.com/book/show/58936071-beastmaking",
    img: "beastmaking.jpg",
    tags: ["Lifestyle"],
    finishedDate: new Date("2026-03-05"),
    comments:
      '*Beastmaking* introduces "a fingers-first approach to becoming a better climber." I found the discussion about active grip very useful; I never really thought about how I open-handed all holds before. Now I pay better attention to what my fingers are doing.',
  },
  {
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    href: "https://www.goodreads.com/book/show/23463279-designing-data-intensive-applications",
    img: "ddia.jpg",
    tags: ["Computer science"],
    finishedDate: new Date("2025-12-22"),
    comments: `Notes: [/ddia](/ddia)

DDIA is *the* most recommended computer science book out there. I'm guessing that it's most helpful for entry-level developers who are just getting into building complex systems. I found that as a computer science *student,* the ideas were abstract and hard to appreciate. It was only when I started working on [bph-site](/eibut#bph-site) that things started to click for me.`,
  },
  {
    title: "System Design Interview",
    author: "Alex Xu",
    href: "https://www.goodreads.com/book/show/54109255-system-design-interview-an-insider-s-guide",
    img: "system-design-interview.jpg",
    tags: ["Computer science"],
    finishedDate: new Date("2025-12-18"),
    comments: `Notes: [/system-design-interview](/system-design-interview)

Most system design books are fairly abstract. Replication, partitioning, consensus—you've heard it over and over again. This book actually gets into the weeds of designing something like a rate-limiter or url shortener. I recommend it even if you're not preparing for a systems design interview.`,
  },
  {
    title: "Moonwalking with Einstein",
    author: "Joshua Foer",
    href: "https://www.goodreads.com/book/show/6346975-moonwalking-with-einstein",
    img: "moonwalking-with-einstein.jpg",
    tags: ["Lifestyle"],
    finishedDate: "High school",
    comments: `The main premise of this book is that good memory can be trained. There's no magic to it. One of the most inspiring stories I've read.`,
  },
];

export default function Nonfiction() {
  // Tag filter system
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  function toggleTag(tag: Tag) {
    if (selectedTags.includes(tag)) {
      setSelectedTags(() => selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  }

  const md = new MarkdownIt();

  const books = nonfiction
    .sort((a, b) => Shelf.compare(a, b, finishedDates, categoryToTags.subject))
    .filter((item) => selectedTags.every((tag) => item.tags?.includes(tag)));
  return (
    <div>
      <p>
        See my <Link href="/fiction">fiction shelf</Link> for my other
        recommendations.
      </p>
      <div className="pb-4">
        <div className="flex pb-2 space-x-1"></div>
        {Object.entries(categoryToTags).map(([category, tags]) => {
          return (
            <div className="flex flex-wrap gap-1 py-1" key={category}>
              {tags.map((tag) => (
                <button
                  key={`${tag}-main`}
                  className={`text-xs rounded-full px-1.5 py-0.5 ${selectedTags.includes(tag) ? tagStyles[tag] : "bg-neutral-100"}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          );
        })}
      </div>
      <div>
        {books
          .filter((item) => Shelf.statusOf(item.finishedDate) !== "To Read")
          .map((item, i, items) => (
            <div key={i}>
              {(i === 0 ||
                Shelf.statusOf(item.finishedDate) !==
                  Shelf.statusOf(items[i - 1].finishedDate)) && (
                <p className="font-medium pt-4">
                  {Shelf.statusOf(item.finishedDate)}
                </p>
              )}
              <div
                id={Shelf.slug(item.title)}
                className="flex flex-col sm:flex-row space-x-0 sm:space-x-4 items-start scroll-mt-4"
              >
                {/* Image */}
                {Shelf.imagesOf(item).length > 0 && (
                  <div className="flex-shrink-0 py-4">
                    <BookCovers
                      dir="nonfiction"
                      imgs={Shelf.imagesOf(item)}
                      title={item.title}
                    />
                  </div>
                )}

                {/* Content */}
                <div className="flex-1 py-2 min-w-0">
                  {/* Title and date */}
                  <BookTitle
                    title={item.title}
                    author={item.author}
                    href={item.href}
                    date={item.finishedDate}
                  />
                  {/* Tag section */}
                  <div className="flex flex-wrap gap-1 py-1">
                    {(item.tags ?? [])
                      .sort((a, b) => {
                        for (const category of tagCategories) {
                          const indexA = categoryToTags[category].indexOf(a);
                          const indexB = categoryToTags[category].indexOf(b);
                          if (indexA === -1 && indexB === -1) continue;
                          if (indexA === -1 || indexB === -1)
                            return indexB - indexA;
                          return indexA - indexB;
                        }
                        return -1;
                      })
                      .map((tag) => (
                        <button
                          key={`${item.title}-${tag}`}
                          className={`text-xs rounded-full px-2 py-0.5 whitespace-nowrap ${
                            selectedTags.includes(tag)
                              ? tagStyles[tag]
                              : "bg-neutral-100"
                          }`}
                          onClick={() => toggleTag(tag)}
                        >
                          {tag}
                        </button>
                      ))}
                  </div>
                  {/* Comments */}
                  {item.comments && (
                    <BookComments html={md.render(item.comments)} />
                  )}
                </div>
              </div>
            </div>
          ))}
      </div>
      {books.some((b) => Shelf.statusOf(b.finishedDate) === "To Read") && (
        <>
          <p className="font-medium pt-4">To Read</p>
          <p>This is an equivalent to a Steam wishlist.</p>
          <ToReadList
            books={books.filter(
              (b) => Shelf.statusOf(b.finishedDate) === "To Read",
            )}
            subjects={categoryToTags.subject}
          />
        </>
      )}
    </div>
  );
}
