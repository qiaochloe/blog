// The sections of the Daily. The menus and the panels on Today share these
// names. panel and text are the colors of a section's panel.
export const sections = {
  notes: {
    href: "/daily/questions",
    label: "Notes",
    lang: "en",
    panel: "bg-slate-blue-50",
    text: "text-slate-blue-800",
  },
  reading: {
    href: "/daily/reading",
    label: "阅读",
    lang: "zh-Hans",
    panel: "bg-tuscan-sun-50",
    text: "text-tuscan-sun-800",
  },
  words: {
    href: "/daily/words",
    label: "词汇",
    lang: "zh-Hans",
    panel: "bg-sap-green-50",
    text: "text-sap-green-800",
  },
};

export type Section = (typeof sections)[keyof typeof sections];
