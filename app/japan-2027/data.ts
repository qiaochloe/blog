export type City = "tokyo" | "osaka" | "kyoto";

// A place links to Google Maps by default. `href` overrides it and `plain` turns the link off.
export type Place = {
  name: string;
  time?: string;
  // Only for things we've booked, along with `time`.
  star?: boolean;
  note?: string;
  q?: string;
  href?: string;
  book?: boolean;
  plain?: boolean;
};

export type Day = {
  id: string;
  date: string;
  weekday: string;
  emoji: string;
  title: string;
  city: City;
  photo: string;
  note?: string;
  // Check-in and check-out times on the days we change hotels.
  stay?: string[];
  // A plain step, or a booked ride with its time and seats.
  go: (string | Place)[];
  do: Place[];
  eat: Place[];
};

export type Hotel = {
  city: City;
  nights: string;
  name: string;
  address: string;
  station: string;
  checkin: string;
  checkout: string;
};

export type Booking = {
  emoji: string;
  what: string;
  when?: string;
  note?: string;
  href?: string;
  q?: string;
};

export type Credit = {
  slug: string;
  artist: string;
  license: string;
  page: string;
};

export const hotels: Hotel[] = [
  {
    city: "tokyo",
    nights: "Dec 28 to Jan 4",
    name: "Tokyo Guesthouse HIVE",
    address: "1-5-6 Nihonbashi Bakurocho, Chuo-ku",
    station: "Bakurocho, Higashi-Nihombashi",
    checkin: "4 PM to 9 PM",
    checkout: "11 AM",
  },
  {
    city: "osaka",
    nights: "Jan 4 to Jan 7",
    name: "Bijou Suites Naniwa",
    address: "1-14-15 Tengachaya, Nishinari-ku",
    station: "Matsudacho tram, Tengachaya",
    checkin: "4 PM",
    checkout: "10 AM",
  },
  {
    city: "kyoto",
    nights: "Jan 7 to Jan 11",
    name: "Rest Collection Jingu Nijo",
    address: "283-8 Ishiwaracho, Sakyo-ku",
    station: "Higashiyama, Jingu-Marutamachi",
    checkin: "3 PM",
    checkout: "10 AM",
  },
  {
    city: "tokyo",
    nights: "Jan 11 to Jan 14",
    name: "Ryokan Ichinao",
    address: "4-12-6 Nishi-Shinjuku, Shinjuku-ku",
    station: "Nishi-Shinjuku-gochome",
    checkin: "4 PM",
    checkout: "10 AM",
  },
];

const SMARTEX = "https://smart-ex.jp/en/";

export const bookings: Booking[] = [
  {
    emoji: "🚄",
    what: "Shinkansen to Osaka",
    when: "Jan 4",
    href: SMARTEX,
    note: "Booked",
  },
  {
    emoji: "🚄",
    what: "Shinkansen to Tokyo",
    when: "Jan 11",
    href: SMARTEX,
    note: "Booked",
  },
  {
    emoji: "🐧",
    what: "Sumida Aquarium",
    when: "Dec 29",
    q: "Sumida Aquarium",
    note: "Booked, show the emailed QR codes",
  },
  {
    emoji: "🍣",
    what: "Nihonbashi Sushi Tsurikin",
    when: "Dec 29",
    q: "Nihonbashi Sushi Tsurikin",
    note: "Booked, 6:30 PM dinner",
  },
  {
    emoji: "🥘",
    what: "Monja Kondo",
    when: "Dec 30",
    q: "Monja Kondo Tsukishima",
  },
  {
    emoji: "🍢",
    what: "Hantei",
    when: "Jan 3",
    q: "Hantei Nezu",
    note: "Call",
  },
  {
    emoji: "🍄",
    what: "Universal Studios Japan",
    when: "Jan 5",
    href: "https://www.usj.co.jp/web/en/us/index.html",
    note: "Booked",
  },
  {
    emoji: "🦈",
    what: "Kaiyukan",
    when: "Jan 6",
    href: "https://www.kaiyukan.com/",
  },
  {
    emoji: "🦀",
    what: "Kani Doraku",
    when: "Jan 6",
    q: "Kani Doraku Dotonbori Honten",
    note: "Booked, 6:30 PM dinner",
  },
  {
    emoji: "🍲",
    what: "Nanzenji Junsei",
    when: "Jan 7",
    q: "Nanzenji Junsei Kyoto",
  },
  {
    emoji: "🥩",
    what: "Mishima-tei",
    when: "Jan 8",
    q: "Mishima-tei Kyoto Teramachi",
    note: "Sukiyaki lunch",
  },
  {
    emoji: "🔪",
    what: "Knife workshop at Hamonoya Hirai",
    when: "Jan 9",
    q: "Hamonoya Hirai Kyoto",
    note: "Booked, 1 PM, Jason and Alex",
  },
  {
    emoji: "🍱",
    what: "Unagi Hirokawa",
    when: "Jan 10",
    q: "Unagi Hirokawa Arashiyama",
    note: "No walk-ins",
  },
  {
    emoji: "🥩",
    what: "Pandora Nishiguchi",
    when: "Jan 11",
    q: "ステーキ&しゃぶしゃぶ パンドラ 西口店",
    note: "Booked, 6:45 PM dinner",
  },
  {
    emoji: "🍽️",
    what: "Dinner at Ikebukuro PARCO",
    when: "Jan 12",
    q: "Ikebukuro PARCO",
    note: "Booked, 6:30 PM",
  },
  {
    emoji: "🍚",
    what: "Hikiniku to Come",
    when: "Jan 13",
    href: "https://www.tablecheck.com/en/shops/hikinikutocome/reserve",
    note: "Lunch, booking opens about 7 days ahead",
  },
  {
    emoji: "🍣",
    what: "Sushi Tokyo Ten",
    when: "Jan 13",
    href: "https://www.tablecheck.com/en/shops/sushitokyo-ten-shinjuku/reserve",
    note: "Omakase dinner",
  },
];

export const before: Booking[] = [
  {
    emoji: "🛂",
    what: "Fill out Visit Japan Web",
    href: "https://www.vjw.digital.go.jp/",
  },
  { emoji: "🚇", what: "Add Suica to Apple Wallet" },
  { emoji: "📶", what: "Set up an eSIM" },
  {
    emoji: "💴",
    what: "Exchange ¥20,000 each at Narita",
    q: "Narita Airport currency exchange",
  },
  {
    emoji: "📱",
    what: "Download Google Maps, Google Translate, Tabelog, SmartEX, and Uber",
  },
];

export const after: Booking[] = [
  {
    emoji: "🧾",
    what: "Claim your tax refund",
    when: "Jan 14",
    href: "https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00054.html",
    note: "Before checking bags, scan your passport at the customs kiosk with every tax-free item in hand, or use Visit Japan Web",
  },
];

export const days: Day[] = [
  {
    id: "dec-28",
    date: "Dec 28",
    weekday: "Mon",
    emoji: "✈️",
    title: "Land in Tokyo",
    city: "tokyo",
    photo: "nihonbashi",
    note: "Alex J lands 2:55 PM. Chloe and Jason land 7:55 PM.",
    stay: ["Check in to HIVE from 4 PM to 9 PM"],
    go: ["Keisei Access Express from Narita to Higashi-Nihombashi · 70 min"],
    do: [
      {
        name: "FamilyMart",
        note: "open 24/7, 3 min away, try FamiChiki, an egg salad sandwich, and onigiri, and grab a hand towel",
        q: "FamilyMart Nihonbashi Kodenmacho",
      },
      {
        name: "7-Eleven",
        note: "backup for supplies",
        q: "7-Eleven Bakurocho Ekimae Nihonbashi",
      },
    ],
    eat: [
      {
        name: "Tsujihan",
        note: "seafood rice bowl, ¥2,000",
        q: "Tsujihan Nihonbashi",
      },
      { name: "Konbini bento", note: "for late arrivals", plain: true },
    ],
  },
  {
    id: "dec-29",
    date: "Dec 29",
    weekday: "Tue",
    emoji: "🗼",
    title: "Asakusa and Solamachi",
    city: "tokyo",
    photo: "skytree",
    go: ["Toei Asakusa line to Asakusa", "Walk to Solamachi · 20 min"],
    do: [
      {
        name: "Nakamise and Senso-ji",
        q: "Nakamise Shopping Street",
      },
      {
        name: "Kappabashi",
        note: "knife street",
        q: "Kappabashi Dougu Street",
      },
      {
        name: "Samurai Ninja Museum",
        note: "optional",
        q: "Samurai Ninja Museum Asakusa",
      },
      {
        name: "Sumida Aquarium",
        star: true,
        note: "penguins and jellyfish, booked",
      },
      {
        name: "Solamachi",
        note: "souvenirs at the base of Skytree",
        q: "Tokyo Solamachi",
      },
    ],
    eat: [
      {
        name: "Solamachi 31st floor",
        note: "lunch with a view",
        q: "Tokyo Solamachi",
      },
      {
        name: "Nihonbashi Sushi Tsurikin",
        time: "6:30 PM",
        star: true,
        note: "dinner, booked",
        q: "Nihonbashi Sushi Tsurikin",
      },
      {
        name: "Cattlea",
        note: "the original curry bread for breakfast in Morishita, fried around 7 AM, 11 AM, and 3 PM, check New Year hours",
        q: "Cattlea bakery Morishita",
      },
      {
        name: "Toriton",
        note: "Hokkaido conveyor sushi, ¥3,000",
        q: "Toriton Tokyo Solamachi",
      },
      {
        name: "Sometaro",
        note: "okonomiyaki in a prewar house, ¥2,000",
        q: "Sometaro Asakusa",
      },
      {
        name: "Matcha Kaminari Issa",
        note: "matcha sweets by Senso-ji, 10 AM to 5 PM",
        q: "Kaminari Issa Asakusa",
      },
      {
        name: "Hoppy Street",
        note: "izakaya row for drinks, the small otoshi dish is a seat charge",
        q: "Hoppy Street Asakusa",
      },
    ],
  },
  {
    id: "dec-30",
    date: "Dec 30",
    weekday: "Wed",
    emoji: "📚",
    title: "Comiket",
    city: "tokyo",
    photo: "big-sight",
    note: "Bring water, snacks, and small bills. Picking something up can mean you're buying it, so ask first: 見てもいいですか? (mite mo ii desu ka)",
    go: [
      "Toei Asakusa line to Shimbashi, Yurikamome to Tokyo Big Sight · 45 min",
    ],
    do: [
      {
        name: "Comiket",
        note: "open 10:30 AM to 4 PM, arrive at noon to skip the line, East halls first",
        q: "Tokyo Big Sight",
      },
      {
        name: "Unicorn Gundam",
        note: "a few stops away",
        q: "Unicorn Gundam Statue Odaiba",
      },
    ],
    eat: [
      {
        name: "Toyosu Senkyaku Banrai",
        note: "market food hall for lunch, 3 Yurikamome stops past Big Sight",
        q: "Toyosu Senkyaku Banrai",
      },
      {
        name: "Monja Kondo",
        note: "monjayaki in Tsukishima, ¥3,000",
        q: "Monja Kondo Tsukishima",
        book: true,
      },
      {
        name: "Tsukishima Monja Moheji",
        note: "backup nearby",
        q: "Tsukishima Monja Moheji Flagship",
      },
    ],
  },
  {
    id: "dec-31",
    date: "Dec 31",
    weekday: "Thu",
    emoji: "🎮",
    title: "Akihabara and New Year's Eve",
    city: "tokyo",
    photo: "akihabara",
    note: "Buy food for tomorrow. The last Asakusa line train back is 12:26 AM. After that, walk back from Asakusa, 35 min.",
    go: ["Walk to Akihabara · 20 min"],
    do: [
      {
        name: "Akihabara",
        note: "Bokai's tour",
        q: "Akihabara Electric Town",
      },
      {
        name: "Ameyoko",
        note: "year-end market and dinner, 15 min walk",
      },
      {
        name: "Senso-ji bell",
        note: "108 rings at midnight, then first shrine visit",
        q: "Senso-ji",
      },
    ],
    eat: [
      {
        name: "Marugo",
        note: "tonkatsu lunch, ¥2,500",
        q: "Marugo tonkatsu Akihabara",
      },
      {
        name: "Kanda Yabu Soba",
        note: "New Year's Eve soba, go mid-afternoon",
      },
      { name: "Kanda Matsuya", note: "backup soba nearby" },
      {
        name: "Kanda Daruma",
        note: "taiyaki in Akihabara, 11 AM to 9 PM or until sold out",
        q: "Taiyaki Kanda Daruma Akihabara",
      },
    ],
  },
  {
    id: "jan-1",
    date: "Jan 1",
    weekday: "Fri",
    emoji: "🎍",
    title: "Lucky bags in Harajuku",
    city: "tokyo",
    photo: "laforet",
    note: "Most restaurants and every department store close today.",
    go: ["Toei Shinjuku line to Shinjuku, JR to Harajuku · 35 min"],
    do: [
      { name: "Laforet Harajuku", note: "lucky bags from Jan 1" },
      { name: "Takeshita Street" },
      {
        name: "Yodobashi Akiba",
        note: "electronics lucky bags, near the hotel",
        q: "Yodobashi Camera Multimedia Akiba",
      },
    ],
    eat: [
      { name: "Ichiran", note: "chains stay open", q: "Ichiran Harajuku" },
      { name: "Konbini", note: "stock up the night before", plain: true },
      {
        name: "Yoshinoya or Sukiya",
        note: "gyudon with a raw egg, check the branch is open",
        q: "gyudon Harajuku",
      },
    ],
  },
  {
    id: "jan-2",
    date: "Jan 2",
    weekday: "Sat",
    emoji: "🏬",
    title: "Ginza first sales",
    city: "tokyo",
    photo: "ginza",
    go: ["Hibiya line Kodenmacho to Ginza · 15 min"],
    do: [
      {
        name: "New Year Greeting",
        note: "optional, the imperial family at 9:30 AM, 15 min walk",
        href: "https://www.kunaicho.go.jp/en/visit/greeting/sanga01.html",
      },
      {
        name: "Muji Ginza",
        note: "flagship with a food floor, start here",
      },
      {
        name: "Ginza department stores",
        note: "first sales of the year, open 10 AM",
        q: "Ginza Mitsukoshi",
      },
      { name: "Itoya", note: "stationery", q: "Itoya Ginza" },
      { name: "Uniqlo Ginza", note: "12-floor flagship" },
    ],
    eat: [
      {
        name: "Mitsukoshi food hall",
        note: "lunch, open 10 AM to 6 PM",
        q: "Ginza Mitsukoshi",
      },
      {
        name: "Bairin",
        note: "tonkatsu since 1927, no reservations",
        q: "Ginza Bairin",
      },
      { name: "Ginza Kagari", note: "chicken paitan ramen" },
    ],
  },
  {
    id: "jan-3",
    date: "Jan 3",
    weekday: "Sun",
    emoji: "🏛️",
    title: "Ueno",
    city: "tokyo",
    photo: "national-museum",
    go: ["Hibiya line Kodenmacho to Ueno · 15 min"],
    do: [
      {
        name: "Tokyo National Museum",
        note: "New Year taiko and lion dance, open until 5 PM",
        href: "https://www.tnm.jp/?lang=en",
      },
      { name: "Ueno Park" },
      { name: "Ameyoko", note: "shops reopen" },
      {
        name: "B-PUMP Akihabara",
        note: "bouldering after the museum, 10 AM to 9 PM, first day open after New Year",
        q: "B-PUMP TOKYO Akihabara",
      },
    ],
    eat: [
      {
        name: "Hantei",
        note: "kushiage in a century-old house, ¥4,000",
        q: "Hantei Nezu",
        book: true,
      },
      {
        name: "Ramen Kamo to Negi",
        note: "duck and leek ramen in Okachimachi",
        q: "Ramen Kamo to Negi Ueno Okachimachi",
      },
      { name: "Ameyoko street food", q: "Ameyoko" },
    ],
  },
  {
    id: "jan-4",
    date: "Jan 4",
    weekday: "Mon",
    emoji: "🚄",
    title: "Shinkansen to Osaka",
    city: "osaka",
    photo: "shinkansen",
    note: "Leave HIVE by 10:10 AM. Leave bags in the large coin lockers at Osaka Station until check-in.",
    stay: [
      "Check out of HIVE by 11 AM",
      "Check in to Bijou Suites Naniwa from 4 PM",
    ],
    go: [
      "JR Sobu Rapid line Bakurocho to Tokyo · 30 min",
      {
        name: "Nozomi 371 to Shin-Osaka",
        time: "11:09 AM",
        star: true,
        note: "from Tokyo Station, arrives 1:36 PM (2 h 27 min), car 15, seats 15A to 15C and 16C",
        href: SMARTEX,
      },
      "Midosuji and Sakaisuji lines to Tengachaya · 35 min",
      "Walk to Shinsekai · 15 min",
    ],
    do: [
      {
        name: "Mt. Fuji",
        note: "right side of the train, 40 min after Shinagawa",
        plain: true,
      },
      { name: "Osaka Station City" },
      { name: "Umeda Sky Building", note: "sunset around 5 PM" },
      {
        name: "Shinsekai",
        note: "neon and Tsutenkaku after check-in",
        q: "Tsutenkaku",
      },
    ],
    eat: [
      {
        name: "Ekiben",
        note: "train bento at Tokyo Station",
        q: "Ekibenya Matsuri Tokyo Station",
      },
      {
        name: "Soranoiro Nippon",
        note: "veggie ramen on Tokyo Ramen Street before the train",
        q: "Soranoiro Nippon Tokyo Ramen Street",
      },
      {
        name: "Kiji",
        note: "okonomiyaki lunch under Umeda Sky, ¥1,500",
        q: "Kiji Umeda Sky Building",
      },
      {
        name: "Yaekatsu",
        note: "the kushikatsu locals line up for",
        q: "Yaekatsu Shinsekai",
      },
      {
        name: "Tengu",
        note: "next door, shorter line",
        q: "Tengu kushikatsu Shinsekai",
      },
      {
        name: "Gozasoro",
        note: "imagawayaki inside Osaka Station, 10 AM to 9 PM",
        q: "Gozasoro Osaka Station",
      },
    ],
  },
  {
    id: "jan-5",
    date: "Jan 5",
    weekday: "Tue",
    emoji: "🍄",
    title: "Universal Studios Japan",
    city: "osaka",
    photo: "usj",
    note: "Leave the hotel at 7:45 AM to reach the gate by 8:45 AM. Opening is forecast for 9 AM, so check the official hours the day before. Get the Super Nintendo World timed entry ticket in the USJ app right after you enter.",
    go: [
      "Walk to Tengachaya station · 8 min",
      "Nankai to Shin-Imamiya, JR Loop line to Nishikujo, JR Yumesaki line to Universal City · 35 min, ¥380",
      "Walk to the gate · 5 min",
    ],
    do: [
      {
        name: "Universal Studios Japan",
        star: true,
        note: "be at the gate by 8:45 AM",
        href: "https://www.usj.co.jp/web/en/us/index.html",
      },
      {
        name: "Super Nintendo World",
        note: "5th anniversary event through Jan 11",
        plain: true,
      },
    ],
    eat: [
      {
        name: "Osaka Takoyaki Museum",
        note: "famous takoyaki stands at CityWalk, just outside the gate",
        q: "Osaka Takoyaki Museum Universal CityWalk",
      },
      {
        name: "Mitsuru",
        note: "yakiniku dinner in Dotonbori, ¥5,000, open late",
        q: "Kuroge Wagyu Yakiniku Dotonbori Mitsuru",
      },
    ],
  },
  {
    id: "jan-6",
    date: "Jan 6",
    weekday: "Wed",
    emoji: "🐙",
    title: "Kuromon, Kaiyukan, and Dotonbori",
    city: "osaka",
    photo: "dotonbori",
    go: [
      "Sakaisuji line Tengachaya to Nippombashi · 15 min",
      "Sakaisuji and Chuo lines to Osakako · 30 min",
      "Chuo and Midosuji lines to Namba · 25 min",
    ],
    do: [
      { name: "Kuromon Market", note: "mornings, closes by late afternoon" },
      {
        name: "Kaiyukan",
        note: "whale sharks",
        href: "https://www.kaiyukan.com/",
        book: true,
      },
      { name: "Dotonbori", note: "at night" },
      { name: "Hozenji Yokocho", note: "quiet stone alley" },
    ],
    eat: [
      {
        name: "Naniwa Kuishinbo Yokocho",
        note: "retro food hall next to Kaiyukan",
        q: "Naniwa Kuishinbo Yokocho Tempozan",
      },
      { name: "Takoyaki Wanaka", q: "Takoyaki Wanaka Sennichimae" },
      {
        name: "Hokkyokusei",
        note: "omurice lunch in Shinsaibashi, opens 11:30 AM",
        q: "Hokkyokusei Shinsaibashi",
      },
      {
        name: "Kani Doraku",
        time: "6:30 PM",
        star: true,
        note: "crab dinner, ¥8,000, booked",
        q: "Kani Doraku Dotonbori Honten",
      },
    ],
  },
  {
    id: "jan-7",
    date: "Jan 7",
    weekday: "Thu",
    emoji: "🏮",
    title: "Kyoto and Higashiyama",
    city: "kyoto",
    photo: "kiyomizu",
    note: "Leave bags in the lockers at Gion-Shijo station until check-in. Alex W lands at Haneda 5:45 PM and takes the 8:37 PM Nozomi 507 from Shinagawa, arriving at Kyoto Station at 10:42 PM.",
    stay: [
      "Check out of Bijou Suites Naniwa by 10 AM",
      "Check in to Rest Collection Jingu Nijo from 3 PM",
    ],
    go: [
      "Sakaisuji line to Kitahama, Keihan to Gion-Shijo · 80 min",
      "Taxi with bags to the hotel after 3 PM · 10 min",
    ],
    do: [
      {
        name: "Ninenzaka and Sannenzaka",
        note: "walk up from Gion",
        q: "Ninenzaka",
      },
      { name: "Kiyomizu-dera", note: "open until 6 PM" },
      {
        name: "Gion at dusk",
        note: "Hanamikoji and Shirakawa",
        q: "Hanamikoji Street",
      },
    ],
    eat: [
      {
        name: "Izuju",
        note: "mackerel sushi lunch by Yasaka Shrine",
        q: "Izuju Gion",
      },
      {
        name: "Nanzenji Junsei",
        note: "tofu hot pot dinner near the hotel, ¥4,000",
        q: "Nanzenji Junsei Kyoto",
        book: true,
      },
    ],
  },
  {
    id: "jan-8",
    date: "Jan 8",
    weekday: "Fri",
    emoji: "🏯",
    title: "Nijo Castle and Manga Museum",
    city: "kyoto",
    photo: "nijo",
    go: ["Tozai line Higashiyama to Nijojo-mae · 20 min"],
    do: [
      { name: "Nijo Castle", note: "squeaky nightingale floors" },
      {
        name: "Kyoto International Manga Museum",
        href: "https://www.kyotomm.jp/en/",
      },
      { name: "Nishiki Market", note: "Aritsugu for knives" },
      {
        name: "Teramachi and Shinkyogoku",
        note: "covered shopping arcades",
        q: "Shinkyogoku Shopping Street",
      },
      {
        name: "ADSUMMUM Shinkyogoku",
        note: "optional bouldering before dinner, 10 AM to 10 PM, in the arcade",
        q: "Climbing Gym ADSUMMUM 新京極店",
      },
      {
        name: "Toka Ebisu",
        note: "festival at Kyoto Ebisu Shrine, open until 11 PM, 10 min walk from Pontocho",
        q: "Kyoto Ebisu Shrine",
      },
    ],
    eat: [
      {
        name: "Mishima-tei",
        note: "sukiyaki lunch on Teramachi, ¥8,000",
        q: "Mishima-tei Kyoto Teramachi",
        book: true,
      },
      {
        name: "Nishiki Market tamagoyaki",
        note: "rolled omelet from the market stalls",
        q: "tamagoyaki Nishiki Market Kyoto",
      },
      {
        name: "Smart Coffee",
        note: "purin in a retro cafe on Teramachi, 8 AM to 7 PM",
        q: "Smart Coffee Kyoto Teramachi",
      },
      {
        name: "Gion Kinana",
        note: "kinako ice cream, go by 5 PM",
        q: "Gion Kinana Kyoto",
      },
      { name: "Honke Owariya", note: "soba since 1465" },
      { name: "Menya Inoichi", note: "dashi ramen" },
      { name: "Gogyo", note: "burnt miso ramen", q: "Kyoto Gogyo" },
      {
        name: "Pontocho",
        note: "riverside alley for dinner",
        q: "Pontocho Alley",
      },
    ],
  },
  {
    id: "jan-9",
    date: "Jan 9",
    weekday: "Sat",
    emoji: "⛩️",
    title: "Fushimi Inari and Uji",
    city: "kyoto",
    photo: "fushimi-inari",
    go: [
      "Keihan to Fushimi-Inari · 25 min",
      "JR Nara line to Uji · 20 min",
      "Keihan Uji line to Chushojima, Keihan to Fushimi-Momoyama · 20 min",
    ],
    do: [
      {
        name: "Fushimi Inari",
        note: "go at 7:30 AM",
        q: "Fushimi Inari Taisha",
      },
      {
        name: "Uji tea street",
        note: "matcha shops on the Byodo-in approach",
        q: "Byodoin Omotesando Uji",
      },
      {
        name: "Knife workshop at Hamonoya Hirai",
        time: "1 PM",
        star: true,
        note: "Jason and Alex, until 2 PM, in central Kyoto",
        q: "Hamonoya Hirai Kyoto",
      },
      {
        name: "Rocher Momoyama",
        note: "indoor bouldering, 10 AM to 11 PM, 6 min from Fushimi-Momoyama",
        q: "京都ボルダリングパーク ロシェ桃山",
      },
    ],
    eat: [
      {
        name: "Nezameya",
        note: "eel and inari sushi at the shrine gate",
        q: "Nezameya Fushimi Inari",
      },
      {
        name: "Nakamura Tokichi",
        note: "matcha soba and sweets",
        q: "Nakamura Tokichi Honten Uji",
      },
      { name: "Itoh Kyuemon", note: "matcha parfaits", q: "Itoh Kyuemon Uji" },
    ],
  },
  {
    id: "jan-10",
    date: "Jan 10",
    weekday: "Sun",
    emoji: "✨",
    title: "Kinkaku-ji and Arashiyama",
    city: "kyoto",
    photo: "kinkakuji",
    go: ["Taxi to Kinkaku-ji · 25 min", "Taxi to Arashiyama · 20 min"],
    do: [
      { name: "Kinkaku-ji", note: "go at 9 AM opening" },
      { name: "Arashiyama bamboo grove", q: "Arashiyama Bamboo Grove" },
      {
        name: "Arashiyama main street",
        note: "snacks and shops",
        q: "Arashiyama Shopping Street",
      },
    ],
    eat: [
      {
        name: "Unagi Hirokawa",
        note: "Michelin-starred eel, ¥6,000",
        q: "Unagi Hirokawa Arashiyama",
        book: true,
      },
      {
        name: "Shoraian",
        note: "tofu course above the river",
        q: "Shoraian Arashiyama",
        book: true,
      },
      {
        name: "Tenkaippin Sohonten",
        note: "the original thick-broth ramen shop, short taxi from the hotel",
        q: "Tenkaippin Sohonten Kyoto",
      },
    ],
  },
  {
    id: "jan-11",
    date: "Jan 11",
    weekday: "Mon",
    emoji: "🚄",
    title: "Back to Tokyo",
    city: "tokyo",
    photo: "omoide-yokocho",
    note: "Holiday, so the station will be busy. Be at Kyoto Station by 12:30 PM.",
    stay: [
      "Check out of Rest Collection Jingu Nijo by 10 AM",
      "Check in to Ryokan Ichinao from 4 PM",
    ],
    go: [
      "Taxi to Kyoto Station · 20 min",
      {
        name: "Nozomi 20 to Tokyo",
        time: "1:01 PM",
        star: true,
        note: "from Kyoto Station, arrives 3:15 PM (2 h 14 min), car 6, seats 14A to 14D",
        href: SMARTEX,
      },
      "JR Chuo line to Shinjuku · 15 min",
    ],
    do: [
      {
        name: "Kyoto Station souvenirs",
        note: "Kyoto sweets and matcha in Isetan's food hall",
        q: "JR Kyoto Isetan",
      },
      {
        name: "Mt. Fuji",
        note: "left side of the train, around 2:30 PM",
        plain: true,
      },
      {
        name: "Tocho observatory",
        note: "free night view",
        q: "Tokyo Metropolitan Government Building Observation Deck",
      },
    ],
    eat: [
      {
        name: "Pandora Nishiguchi",
        time: "6:45 PM",
        star: true,
        note: "steak and shabu-shabu dinner in Nishi-Shinjuku, booked",
        q: "ステーキ&しゃぶしゃぶ パンドラ 西口店",
      },
      {
        name: "Honke Daiichi-Asahi",
        note: "ramen by Kyoto Station",
        q: "Honke Daiichi-Asahi Kyoto",
      },
      {
        name: "Omoide Yokocho",
        note: "yakitori counters",
        q: "Omoide Yokocho Shinjuku",
      },
      {
        name: "Ecchan Ramen",
        note: "late-night chuka soba in Kabukicho",
        q: "Ecchan Ramen Kabukicho",
      },
    ],
  },
  {
    id: "jan-12",
    date: "Jan 12",
    weekday: "Tue",
    emoji: "🍬",
    title: "Kawagoe and Ikebukuro",
    city: "tokyo",
    photo: "kashiya-yokocho",
    note: "Some Kawagoe shops close on Tuesdays.",
    go: [
      "JR Saikyo line Shinjuku to Kawagoe, then bus · 1 h",
      "Tobu Tojo line Kawagoe to Ikebukuro · 30 min",
    ],
    do: [
      {
        name: "Kurazukuri Street",
        note: "shops in Edo-era storehouses",
        q: "Kurazukuri Street Kawagoe",
      },
      {
        name: "Kashiya Yokocho",
        note: "old candy alley",
        q: "Kashiya Yokocho Kawagoe",
      },
      {
        name: "Sunshine City",
        note: "Pokemon Center and malls",
        q: "Sunshine City Ikebukuro",
      },
      { name: "Animate Ikebukuro", note: "anime flagship" },
    ],
    eat: [
      {
        name: "Ikebukuro PARCO",
        time: "6:30 PM",
        star: true,
        note: "dinner with Alex J's family friend, booked",
        q: "Ikebukuro PARCO",
      },
      {
        name: "Shinpachi Shokudo",
        note: "grilled fish breakfast in Nishi-Shinjuku, opens 7 AM",
        q: "Shinpachi Shokudo Nishi-Shinjuku",
      },
      {
        name: "Sweet potato snacks",
        note: "Kawagoe's specialty, all along Kurazukuri Street",
        q: "sweet potato Kawagoe",
      },
      { name: "Ichinoya", note: "Kawagoe's famous eel", q: "Ichinoya Kawagoe" },
      { name: "Mutekiya", note: "tonkotsu ramen", q: "Mutekiya Ikebukuro" },
    ],
  },
  {
    id: "jan-13",
    date: "Jan 13",
    weekday: "Wed",
    emoji: "🛍️",
    title: "Harajuku and Shibuya",
    city: "tokyo",
    photo: "shibuya",
    go: [
      "Walk to Meiji Jingu's Sangubashi entrance · 20 min",
      "Walk through the shrine to Harajuku · 20 min",
      "Walk down Cat Street to Shibuya · 20 min",
    ],
    do: [
      { name: "Meiji Jingu", note: "forest shrine, go early" },
      {
        name: "Ota Memorial Museum",
        note: "ukiyo-e, closes 5:30 PM",
        href: "https://www.ukiyoe-ota-muse.jp/eng/",
      },
      {
        name: "Shibuya Parco",
        note: "Nintendo Tokyo, Pokemon Center, Jump Shop",
      },
      { name: "Shibuya Crossing", q: "Shibuya Scramble Crossing" },
      { name: "Shibuya Loft", note: "5 floors of stationery and gadgets" },
      { name: "Taito Station", note: "big arcade", q: "Taito Station Shibuya" },
    ],
    eat: [
      { name: "Harajuku Gyoza Ro" },
      {
        name: "Maisen",
        note: "tonkatsu in an old bathhouse, ¥2,500, or a katsu sando from the takeaway window",
        q: "Maisen Aoyama Honten",
      },
      {
        name: "Pepper Parlor",
        note: "robot cafe in Tokyu Plaza, 11 AM to 6 PM",
        q: "Pepper Parlor Tokyu Plaza Shibuya",
      },
      {
        name: "Shibuya Yokocho",
        note: "food stall alley under Miyashita Park, 11 AM to 11 PM",
        q: "Shibuya Yokocho Miyashita Park",
      },
      {
        name: "Kaikaina",
        note: "cream and fruit sando in Omotesando",
        q: "Kaikaina Omotesando",
      },
      {
        name: "Hikiniku to Come",
        note: "hambagu with rice and a raw egg for lunch",
        href: "https://www.tablecheck.com/en/shops/hikinikutocome/reserve",
        book: true,
      },
      {
        name: "Sushi Tokyo Ten",
        note: "omakase dinner in Shinjuku, ¥9,900",
        href: "https://www.tablecheck.com/en/shops/sushitokyo-ten-shinjuku/reserve",
        book: true,
      },
    ],
  },
  {
    id: "jan-14",
    date: "Jan 14",
    weekday: "Thu",
    emoji: "✈️",
    title: "Sona Area and fly home",
    city: "tokyo",
    photo: "narita-express",
    note: "Leave bags at Ichinao after check-out.",
    stay: ["Check out of Ryokan Ichinao by 10 AM"],
    go: [
      "Alex J leaves by 6:45 AM for a 10:30 AM flight from Narita",
      "JR Saikyo and Rinkai line to Kokusai-Tenjijo · 30 min",
      "Alex W leaves by 2:45 PM for Haneda",
      "Chloe and Jason take the Narita Express at 5:30 PM",
    ],
    do: [
      {
        name: "Sona Area Tokyo",
        note: "free earthquake survival walkthrough, opens 9:30 AM",
      },
      { name: "Isetan", note: "last shopping", q: "Isetan Shinjuku" },
    ],
    eat: [
      {
        name: "Isetan food hall",
        note: "snacks for the flight",
        q: "Isetan Shinjuku",
      },
    ],
  },
];

export const credits: Credit[] = [
  {
    slug: "nihonbashi",
    artist: "Sitao Xiang",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Chuo-dori_from_Nihonbashi.jpg",
  },
  {
    slug: "skytree",
    artist: "Kakidai",
    license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:Tokyo_Skytree_2014_%E2%85%A2.jpg",
  },
  {
    slug: "big-sight",
    artist: "Morio",
    license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:20030727_27_July_2003_Tokyo_International_Exhibition_Center_Big_Sight_Odaiba_Tokyo_Japan.jpg",
  },
  {
    slug: "akihabara",
    artist: "Phineyes",
    license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Sotokanda,_Akihabara_Electric_Town_at_night_20231114.png",
  },
  {
    slug: "national-museum",
    artist: "Wiiii",
    license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:Tokyo_National_Museum,_Honkan_2010.jpg",
  },
  {
    slug: "shinkansen",
    artist: "MaedaAkihiko",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Series-N700S-J2.jpg",
  },
  {
    slug: "dotonbori",
    artist: "Type specimen",
    license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:Osaka_Dotonbori_Ebisu_Bridge.jpg",
  },
  {
    slug: "kiyomizu",
    artist: "Jordy Meow",
    license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:Kiyomizu.jpg",
  },
  {
    slug: "nijo",
    artist: "Unknown",
    license: "Public domain",
    page: "https://commons.wikimedia.org/wiki/File:NinomaruPalace.jpg",
  },
  {
    slug: "fushimi-inari",
    artist: "Basile Morin",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine,_Kyoto,_Japan.jpg",
  },
  {
    slug: "kinkakuji",
    artist: "Nacaru",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Golden_Pavilion_Kinkaku-ji_water_mirror_2024.jpg",
  },
  {
    slug: "omoide-yokocho",
    artist: "Dick Thomas Johnson",
    license: "CC BY 2.0",
    page: "https://commons.wikimedia.org/wiki/File:Omoide_Yokocho_(53146846607).jpg",
  },
  {
    slug: "laforet",
    artist: "Rs1421",
    license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:Laforet-Harajuku-Tokyo-01.jpg",
  },
  {
    slug: "ginza",
    artist: "Kakidai",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Ginza-WAKO_at_night.jpg",
  },
  {
    slug: "kashiya-yokocho",
    artist: "dailytransit",
    license: "CC BY-SA 2.0",
    page: "https://commons.wikimedia.org/wiki/File:Kashiya_yokocho.jpg",
  },
  {
    slug: "shibuya",
    artist: "David Kernan",
    license: "CC BY 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Shibuya_Crossing,_Aerial.jpg",
  },
  {
    slug: "usj",
    artist: "Jpatokal",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:USJ_Super_Nintendo_World_overview.jpg",
  },
  {
    slug: "narita-express",
    artist: "MaedaAkihiko",
    license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:JRE_Series-E259R-Ne003.jpg",
  },
];
