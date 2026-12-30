"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import {
  BookComments,
  BookCovers,
  BookTitle,
  Shelf,
  ToReadList,
  UnreadStatus,
} from "./Shelf";
import MarkdownIt from "markdown-it";

const tags = [
  "Novel",
  "Webnovel",
  "Webcomic",
  "Manga",

  "Chinese",
  "Japanese",
  "English",
  "French",
  "Korean",

  "BL",
  "GL",
  "BG",

  "Action",
  "Wuxia",
  "Xianxia",
  "Imperial China",
  "Western Royalty",
  "Modern",
  "Sci-Fi",
  "Fantasy",
  "ABO",
  "Role Reversal",
  "Infinite Flow",
  "Transmigration",
] as const;
type Tag = (typeof tags)[number];

const tagCategories = [
  "medium",
  "originalLanguage",
  "relationship",
  "setting",
  "other",
] as const;
type TagCategory = (typeof tagCategories)[number];

const categoryToTags: Record<TagCategory, Tag[]> = {
  medium: ["Webnovel", "Webcomic", "Manga", "Novel"],
  originalLanguage: ["Chinese", "Japanese", "Korean", "English", "French"],
  relationship: ["BL", "GL", "BG"],
  setting: [
    "Action",
    "Wuxia",
    "Xianxia",
    "Imperial China",
    "Modern",
    "Sci-Fi",
    "Fantasy",
    "Western Royalty",
  ],
  other: ["ABO", "Role Reversal", "Infinite Flow", "Transmigration"],
};

const tagStyles: Record<Tag, string> = {
  Webnovel: "bg-neutral-200 text-neutral-800",
  Novel: "bg-neutral-200 text-neutral-800",
  Webcomic: "bg-neutral-200 text-neutral-800",
  Manga: "bg-neutral-200 text-neutral-800",

  Chinese: "bg-tuscan-sun-100 text-tuscan-sun-900",
  Japanese: "bg-tuscan-sun-100 text-tuscan-sun-900",
  English: "bg-tuscan-sun-100 text-tuscan-sun-900",
  French: "bg-tuscan-sun-100 text-tuscan-sun-900",
  Korean: "bg-tuscan-sun-100 text-tuscan-sun-900",

  BL: "bg-tangerine-100 text-tangerine-900",
  GL: "bg-tangerine-100 text-tangerine-900",
  BG: "bg-tangerine-100 text-tangerine-900",

  Action: "bg-maximum-blue-100 text-maximum-blue-900",
  Wuxia: "bg-maximum-blue-100 text-maximum-blue-900",
  Xianxia: "bg-maximum-blue-100 text-maximum-blue-900",
  "Imperial China": "bg-maximum-blue-100 text-maximum-blue-900",
  "Western Royalty": "bg-maximum-blue-100 text-maximum-blue-900",
  Modern: "bg-maximum-blue-100 text-maximum-blue-900",
  "Sci-Fi": "bg-maximum-blue-100 text-maximum-blue-900",
  Fantasy: "bg-maximum-blue-100 text-maximum-blue-900",
  ABO: "bg-new-york-pink-100 text-new-york-pink-900",
  "Infinite Flow": "bg-sap-green-100 text-sap-green-900",
  Transmigration: "bg-kobicha-100 text-kobicha-900",
  "Role Reversal": "bg-kobicha-100 text-kobicha-900",
};

const finishedDates = [
  "Elementary School",
  "Middle School",
  "High School",
  "Fall 2023",
  "Summer 2024",
  "Fall 2024",
] as const;

type FinishedDate = (typeof finishedDates)[number] | null;

type Book = {
  title: string;
  author?: string;
  finishedDate: FinishedDate | UnreadStatus | Date | null;
  href?: string;
  img?: string;
  tags?: Tag[];
  comments?: string | ReactNode;
};

// A stack of books shown as one entry with layered covers
type StackedBook = Omit<Book, "img"> & {
  imgs: string[];
};

const fiction: (Book | StackedBook)[] = [
  {
    title: "Kagurabachi",
    author: "Takeru Hokazono",
    finishedDate: "Reading",
    href: "https://www.viz.com/kagurabachi",
    imgs: ["kb.jpg", "kb-2.jpg", "kb-3.jpg"],
    tags: ["Manga", "Japanese", "Modern", "Action"],
  },
  {
    title: "Pokémon Adventures",
    author: "Hidenori Kusaka",
    finishedDate: "Elementary School",
    href: "https://www.goodreads.com/series/101769-pok-mon-adventures",
    imgs: ["pa.jpg", "pa-2.jpg", "pa-3.jpg"],
    tags: ["Manga", "Japanese", "Action"],
    comments:
      "This series really inspires the feeling of childhood - traveling into the world, going on adventures, and catching Pokemon. The manga series is also much darker and plot-heavy than the anime, and the villains are more well-motivated. It's just really good!",
  },
  {
    title: "Kitchen Princess",
    author: "Natsumi Ando and Miyuki Kobayashi",
    finishedDate: "Elementary School",
    href: "https://www.goodreads.com/series/53381-kitchen-no-ohime-sama",
    imgs: ["kp.jpg", "kp-2.jpg", "kp-3.jpg"],
    tags: ["Manga", "Japanese", "Modern", "BG"],
    comments:
      "One of the few shoujo manga I've enjoyed. While you might think that this is just slice of life, there's a lot of touching scenes in there that I still remember to this day.",
  },
  {
    title: "Yu-Gi-Oh!",
    author: "Kazuki Takahashi",
    finishedDate: "Elementary School",
    href: "https://www.goodreads.com/series/136468-yu-gi-oh",
    imgs: ["ygo.jpg", "ygo-duelist.jpg", "ygo-mw.jpg"],
    tags: ["Manga", "Japanese", "Modern", "Action"],
    comments:
      "This series begins by introducing this spirit who punishes criminals through punishment games - this probably one of the coolest horror/mystery concepts I've seen. It also inspired me to take [Middle Egyptian](/courses#egyt-1310-middle-egyptian-i) in college.",
  },
  {
    title: "Harry Potter",
    author: "J.K. Rowling",
    finishedDate: "Elementary School",
    href: "https://www.goodreads.com/series/45175-harry-potter",
    imgs: ["hp.jpg", "hp-2.jpg", "hp-3.jpg"],
    tags: ["Novel", "English", "Fantasy"],
    comments: `I know that this series is currently deeply unpopular in some circles. Because of what the author has said, a lot of people like to say that the series is unimpressive and unwarranting of its fame.

I don't agree. I thought - and still do think - that this is probably the most impressive, immersive, and interesting world-building that I have ever read. It straddles the line between magical and illogical (similar to the way that the real world also often works in weird ways). The plot flows quickly, and you learn about the world alongside the main character. It's so good that mountains and mountains of [derivative text](https://archiveofourown.org/works?commit=Sort+and+Filter&work_search%5Bsort_column%5D=kudos_count&work_search%5Bother_tag_names%5D=&work_search%5Bexcluded_tag_names%5D=&work_search%5Bcrossover%5D=&work_search%5Bcomplete%5D=&work_search%5Bwords_from%5D=&work_search%5Bwords_to%5D=&work_search%5Bdate_from%5D=&work_search%5Bdate_to%5D=&work_search%5Bquery%5D=&work_search%5Blanguage_id%5D=&tag_id=Harry+Potter+-+J*d*+K*d*+Rowling) has been made out of it.`,
  },
  {
    title: "Percy Jackson and the Olympians",
    author: "Rick Riordan",
    finishedDate: "Middle School",
    href: "https://rickriordan.com/series/percy-jackson-and-the-olympians/",
    imgs: ["pj.jpg", "pj-2.jpg", "pj-3.jpg"],
    tags: ["Novel", "English", "Modern", "Action", "Fantasy"],
    comments: `Like many people, I had a mythology phase - and it was mostly because of this book. *Percy Jackson’s Greek Heroes* and *Percy Jackson’s Greek Gods* is particularly good because you can actually read the real stories! It was amazing.

I will say that the actual series doesn't quite have as much reread value as some of the other items on this list. The plot gets convoluted, some of the pacing is slow, and there is a massive cast and POV switches every chapter. By the time I got to *The Heroes of Olympus*, I was very much trudging to the end. (I also think that the *Kane Chronicles* is actually a bit better than the original series.`,
  },
  {
    title: "Project Hail Mary",
    author: "Andy Weir",
    finishedDate: new Date("2025-10-21"),
    href: "https://www.goodreads.com/book/show/54493401-project-hail-mary",
    img: "phm.jpg",
    tags: ["Novel", "English", "Sci-Fi"],
    comments:
      "Project Hail Mary is by the same author as The Martian. One of the best science fiction books I've ever read. You can really appreciate how the author conveys their love for science through the main character. The opening scene—where he figured out that he was on a spacecraft by taking simple measurements—was just brilliant. I also loved the depiction of the alien race. It really makes you think: what kind of knowledge is intrinsic, and what kind of knowledge is cultural? Anyway, highly recommend, I stayed up until 5 AM the day before my engineering exam reading this.",
  },
  {
    title: "Kaguya-sama Wants To Be Confessed To",
    author: "Aka Akasaka",
    finishedDate: new Date("2025-06-21"),
    href: "https://guya.cubari.moe/",
    imgs: ["kaguya-sama-1.jpg", "kaguya-sama-2.jpg", "kaguya-sama-3.jpg"],
    tags: ["Manga", "Japanese", "Modern", "BG"],
    comments:
      "Read it after enjoying Akasaka's other work, Oshi no Ko. I don't typically read slice-of-life, but I thought that this had a really solid start and end. Something that's really great about slice-of-life romance is that the main characters have meaningful platonic friendships with other people too. The couple doesn't live in a two-man world. I appreciate that.",
  },
  {
    title: "Oshi no Ko",
    author: "Aka Akasaka",
    finishedDate: new Date("2025-06-18"),
    href: "https://www.goodreads.com/book/show/55222222-1-oshi-no-ko-1",
    imgs: ["onk.jpeg", "onk-2.jpg", "onk-3.jpg"],
    tags: ["Manga", "Japanese", "Modern", "BG"],
    comments:
      "Oshi no Ko raises the standard of media for me. First, the manga is seriously good. The premise is refreshingly original: two fans of a pop idol die and are reincarnated as her twin children. It sets the stage perfectly for a comedy-mystery-drama.\n\nI'm someone who cares about character design first and foremost. The main characters, Aqua and Ruby, have a sort of compelling attraction that real celebrities have. Frankly speaking, I can see why literally every major female character (Kana, Akane, Ruby) fall in love with Aqua. \n\nAka was very creative with the entertainment setting. For context, most of the media I've seen about showbiz comes from China and tends to revolve around 'face-slapping' revenge arcs. In contrast, Oshi no Ko dives deep into unique Japanese entertainment culture characteristics (idols, 2.5D musicals, manga) and doesn't shy away from serious topics like cyberbulling, stalking, and industry abuse. (I'm not even mad about the ending.)\n\nLastly, all the adaptations have been strong across the board. The animation is beautiful, and the music from Yoasobi slaps. [Idol](https://youtu.be/RkjSfZ30GM4?si=w45tDhaauRsNPqI7) is probably my most played song on DDR.",
  },
  {
    title: "After I Turned From O to A I Became the National Male God",
    author: "一人路过",
    finishedDate: "Fall 2024",
    href: "https://www.novelupdates.com/series/after-i-turned-from-o-to-a-i-became-the-national-male-god/",
    img: "aitfotaibtnmg.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Sci-Fi", "ABO", "Role Reversal"],
    comments:
      "The MC gong is very good. He's gentle, considerate, and attracts a lot of people to his side but always puts the ML first. He handles most problems very reasonably, but he can be unexpectedly willful about what he wants (like eventually openly being in a relationship with the ML!). \n\nThe ML shou is where this novel really shines for me. He's very unruly and fierce (really like a delinquent) when we first meet him, but he is a little bit shy when it comes to his relationship with the MC. He is a very fleshed-out characters, with his own cast of friends, values, good traits and bad traits. I love that the author doesn't shy away from giving him insecurities, jealousies, and fears, but the MC always reaffirms that he loves him regardless of his \"advantages and disadvantages.\" Even though it is implied that the ML is the shou, I would say that it's more about their circumstances pheromone incompatibility & the ML never acts like an O torward the MC. \n\nI actually think that the writing, plot, and characterization is not very polished, but this is why the characters could continue to surprise me. The MC can be at times gentle or willful, and the ML can be at times grumpy or flustered or jealous.",
  },
  {
    title: "Global Examination",
    author: "木苏里",
    finishedDate: "Fall 2024",
    href: "https://www.novelupdates.com/series/global-examination/",
    img: "ge.jpeg",
    tags: ["Webnovel", "Chinese", "Webcomic", "BL", "Infinite Flow"],
    comments:
      'This is another novel in the 无限流 ("infinity flow") genre. I started with the manhua and liked it so much that I finished the webnovel.\n\n From the onset, the MC is quiet, reticent, and a little bit cold. The ML is flamboyant, the type that pushes the boundaries of the system rules. They work together extremely well, but it\'s a bit difficult for me to characterize the relationship between the MC and ML. Their relationship is full of subtle moments, most likely because the setting forced them to be clandestine. Their dynamic is "silent, implicit understanding." The backstory and the plot is excellent. It\'s hard for me to describe more without spoilers, but I really loved this.',
  },
  {
    title: "Gold Class Fighter",
    author: "泡泡雪儿",
    finishedDate: "Fall 2024",
    href: "https://www.novelupdates.com/series/gold-class-fighter/",
    img: "gcf.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Wuxia", "Modern"],
    comments:
      "A real modern wuxia novel, set in 90s China. Think gangs and Jianghu honor. The MC and the ML both have their good points. They feel... like people who really could have existed during this time.",
  },
  {
    title: "Kaleidoscope of Death",
    author: "西子绪",
    finishedDate: "High School",
    href: "https://www.novelupdates.com/series/kaleidoscope-of-death/",
    img: "kod.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Infinite Flow"],
    comments:
      'This is the first novel that I read in the 无限流 ("infinity flow") genre. Very scary, but every arc delivered, except perhaps the last one. The ML is consistently one of the highlights of this novel. He\'s just hilarious, the kind that has a great comeback every time but feels very reassuring and capable. Especially loved the first arc where he crossdressed as a 大美女.',
  },
  {
    title: "Liu Yao: The Revitalization of Fuyao Sect",
    author: "Priest",
    finishedDate: "High School",
    href: "https://www.novelupdates.com/series/liu-yao-the-revitalization-of-fuyao-sect/",
    img: "lytrofs.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Xianxia"],
    comments:
      "I think the reviews might dissect the themes of this novel much better than I can, so I will just focus on the main relationship here. The MC is silent, resilient, and the type to push himself to his limits. I read this novel for the MC; he's simply that inspiring. \n\nThe ML is pure peacock material but takes on more and more responsibilities after the time-skip. I like him quite a lot too. In another setting, with another MC, I would probably find him too possessive, but our MC is simply too top-notch and keeps him in line. \n\nReview: It's a very good novel, and was my most favorite for a long time. The writing is one of the most mature of the listings here.",
  },
  {
    title: "No One Can Refuse Doggie A",
    author: "戏问",
    finishedDate: "Fall 2024",
    href: "https://www.novelupdates.com/series/no-one-can-refuse-doggie-a/",
    img: "nocrda.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "ABO", "Modern"],
    comments:
      "The MC is just so pitiful in the beginning of the novel. Every time I think the author is finished with setting up the tragic backstory, more things just kept happening... No complaints about the ML either. He is a little unruly and unreasonable and very fierce.",
  },
  {
    title: "Something's Not Right",
    author: "青色羽翼",
    finishedDate: "Fall 2024",
    href: "https://www.novelupdates.com/series/somethings-not-right/",
    img: "snr.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Imperial China", "Transmigration"],
    comments: "The idea is very similar to Concubine Walkthrough.",
  },
  {
    title: "The Demon Lord Only Wants to Follow the Script",
    author: "即墨遥",
    finishedDate: "Fall 2024",
    href: "https://www.novelupdates.com/series/the-demon-lord-only-wants-to-follow-the-script/",
    img: "tdlowtfts.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Xianxia", "Transmigration"],
    comments:
      "Where do I start with this one. The first half of the novel was quite good, where the MC was completing his tasks, was quite good. The second half was just... frustrating. A lot of the character settings were broken, the MC was no longer decisive, and the plot just wasn't going anywhere. But it's on this list because the beginning was really fantastic.",
  },
  {
    title: "The Professional Three Views Rectifier",
    author: "桑沃",
    finishedDate: "Fall 2024",
    href: "https://www.novelupdates.com/series/the-professional-three-views-rectifier-book-transmigration/",
    img: "tptvr.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Modern", "Transmigration"],
    comments:
      "Fairly unique transmigration plot. The MC continually transmigrates into the ML's world in order to rectify his three views. Of course, the MC is not exactly a saint either. It's a story that is well-executed.",
  },
  {
    title: "This Alpha Is Determined Despite Physical Disability",
    author: "三碗过岗",
    finishedDate: "Fall 2024",
    href: "https://www.novelupdates.com/series/this-alpha-is-determined-despite-physical-disability-interstellar/",
    img: "taiddpd.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Sci-Fi", "ABO", "Transmigration"],
    comments:
      "This an ABO interstellar setting. The MC has a sharp mouth, appears a bit frivolous, but is actually quite gentle and soft-hearted on the inside. The ML is every bit the kind of person that you would expect to rise to the level of major general in such a setting despite being an O. Before meeting our MC, he's restrained, disciplined, and only has mechas and fighting in his heart. They are equals in every way, helping and accommodating each other. \n\nThe plot, I think, is actually quite mild. One of the major themes of the novel is that... you are just one person. When you see a problem, you can only try your best to change things a little bit, and hope that with enough people pushing, something will change. The novel acknowledges how longstanding problems like omega rights, domestic abuse, journalistic privacy violations, and corruption can't just be resolved by one person. Although the translation is ongoing, the MTL is actually quite passable.",
  },
  {
    title:
      "Transmigrating Into The Heartthrob’s Cannon Fodder Childhood Friend",
    author: "妾在山阳",
    finishedDate: "High School",
    href: "https://www.novelupdates.com/series/transmigrating-into-the-heartthrobs-cannon-fodder-childhood-friend/",
    img: "titcfcf.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Modern", "Transmigration"],
    comments:
      "Very standard transmigration story, but I remember really enjoying this one.",
  },
  {
    title: "The Stranger",
    author: "Albert Camus",
    finishedDate: "Fall 2023",
    href: "https://www.goodreads.com/book/show/49552.The_Stranger",
    img: "ts.jpeg",
    tags: ["Novel", "French"],
    comments:
      "French existentialist novel by Albert Camus. I also hate the heat.",
  },
  {
    title: "No Longer Human",
    author: "Osamu Dazai",
    finishedDate: "Fall 2023",
    href: "https://www.goodreads.com/book/show/194746.No_Longer_Human",
    img: "nlh.jpeg",
    tags: ["Novel", "Japanese"],
    comments:
      "Japanese existentialist novel by Dazai Osamu. Found it funny at the time I was reading it, might be depressing in another context.",
  },
  {
    title: "Hell's Paradise: Jigokuraku",
    author: "Yuji Kaku",
    finishedDate: "High School",
    href: "https://www.goodreads.com/series/225906-jigokuraku",
    imgs: ["hpj.jpeg", "hpj-2.jpg", "hpj-3.jpg"],
    tags: ["Manga", "Japanese", "Action", "Fantasy"],
    comments:
      "Japanese manga series. Vivid cast of characters, gorgeous art, and some horror elements.",
  },
  {
    title: "The Name of the Wind",
    author: "Patrick Rothfuss",
    finishedDate: new Date("2024-05-22"),
    href: "https://www.goodreads.com/book/show/186074.The_Name_of_the_Wind",
    img: "tnotw.jpeg",
    tags: ["Novel", "English", "Fantasy"],
    comments:
      "American fantasy novel. Probably the best I've read so fair. Rotherfuss is a master of language, and he makes stories seem magical. Reminds me a little bit of Ken Liu's book The Grace of Kings; while Ken Liu draws upon stories from Chinese history, Rotherfuss pulls a lot from Western tradition.",
  },
  {
    finishedDate: "Summer 2024",
    title: "Knight Flight",
    author: "Leohara",
    href: "https://www.mangaupdates.com/series/vnzjaxh/knight-flight",
    img: "kf.jpeg",
    tags: ["Webcomic", "Korean", "BG", "Western Royalty", "Role Reversal"],
    comments:
      "She's a knight, he's a prince. I don't think I need to say more.",
  },
  {
    finishedDate: "Summer 2024",
    title: "The Black-Haired Princess",
    author: "Ellian Yang",
    href: "https://vyvymanga.net/manga/the-black-haired-princess",
    img: "tbhp.jpeg",
    tags: ["Webcomic", "Korean", "BG", "Western Royalty"],
    comments:
      "She's a princess, he's a prince. Arranged marriages, conspiracies, and about what you'd expect.",
  },
  {
    finishedDate: new Date("2024-07-10"),
    title: "A Study in Scarlet",
    author: "Arthur Conan Doyle",
    href: "https://www.goodreads.com/book/show/102868.A_Study_in_Scarlet",
    img: "asis.jpeg",
    tags: ["Novel", "English"],
    comments:
      "I probably donn't need to tell you that Sherlock Holmes is pretty good. He is different in the book that in the show; more delicate, more emotional, and more human. #TheBookIsBetter",
  },
  {
    finishedDate: new Date("2025-03-22"),
    title: "Until the Tragic Male Lead Walks Again",
    author: "Earth Candy",
    href: "https://xbato.com/title/148791-until-the-tragic-male-lead-walks-again-official",
    img: "uttmlwa.jpeg",
    tags: [
      "Webcomic",
      "Korean",
      "BG",
      "Western Royalty",
      "Role Reversal",
      "Transmigration",
    ],
    comments:
      "It's a pretty good role-reversal story. The FL is hilarious; the ML is a sweetheart. I'm satisfied with the art, humor, and the character archetypes. The ending was a bit abrupt.",
  },
  {
    finishedDate: new Date("2025-09-01"),
    title: "My White Moonlight Took Off His Women’s Clothes",
    author: "刘狗花",
    href: "https://www.novelupdates.com/series/my-white-moonlight-took-off-his-womens-clothes/",
    img: "mwmtohwc.jpeg",
    tags: ["Webnovel", "Chinese", "BL", "Imperial China", "Role Reversal"],
    comments:
      "From my experience, webnovels commonly expose the most depraved love fantasies. Many authors seem to feel that love can only be expressed with possessive, controlling, and excessive behavior. It's rare that an author can create a character that is upright and moral without being a cold bore. This is one of those rare novels that succeed. The MC, a brave general, shines brightly in a world of political filth. I really admire him.\n\n Although the ML is desparately in love with the MC, he restrains himself from excessiveness every time. I could feel how considerate he is of the MC's feelings. He is really afraid of scaring the MC away, and that—to me—is more romantic than uncontrollable behavior.",
  },
];

export default function Fiction() {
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

  const books = fiction
    .sort((a, b) => Shelf.compare(a, b, finishedDates))
    .filter((item) => selectedTags.every((tag) => item.tags?.includes(tag)));
  return (
    <div>
      <p>
        Beware of spoilers. Check out my{" "}
        <Link href="/nonfiction">nonfiction shelf</Link> for my other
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
                      dir="fiction"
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
                  {item.comments &&
                    (typeof item.comments === "string" ? (
                      <BookComments html={md.render(item.comments)} />
                    ) : (
                      <BookComments>{item.comments}</BookComments>
                    ))}
                </div>
              </div>
            </div>
          ))}
      </div>
      {books.some((b) => Shelf.statusOf(b.finishedDate) === "To Read") && (
        <>
          <p className="font-medium pt-4">To Read</p>
          <ToReadList
            books={books.filter(
              (b) => Shelf.statusOf(b.finishedDate) === "To Read",
            )}
          />
        </>
      )}
    </div>
  );
}
