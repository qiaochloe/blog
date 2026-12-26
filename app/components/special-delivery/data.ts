// Everything here reaches the browser, so it holds clues and no answers.
// Answers are in answers.ts, which stays on the server.

export type Drawing = {
  width: number;
  height: number;
  lines: string;
  shapes: string;
  centers?: number[];
};

export const STEPS = [
  "combine",
  "search",
  "swag",
  "peptide",
  "strand",
  "energy",
  "riddle",
] as const;

export type StepId = (typeof STEPS)[number];

// What the server sends back for a right answer.
export type Reveal = {
  name: string;
  drawing?: Drawing;
  enzyme?: string;
  moves?: string;
  riddle?: string;
  ending?: string;
};

export const HANGMAN_LENGTH = 22;

export const GRID = [
  "CQMZTAKRWPLEBOHNTHENBOUCHAUGRAV",
  "AEUNHBWCJISOHCULEHPKRBIOLOGYATI",
  "TMLABIOCHEMROCKSAIOOLISHEPAGSAL",
  "EFILONEYLEHACIMTNDLPRBASEDOHPOI",
  "CYDOUTWENTYORHNEGRYYIEXTAHPSRYP",
  "HMADELLOUDDREOACTRPHADHYPEREHDO",
  "OBYPNUAPIOYLEROILAESUTRAMSTDERP",
  "LKATIEYRNFADEMUHNDPCHOPTASULFUR",
  "ANACREEQLRCTOOATGITAKNOIENSORFO",
  "MOUPLSYNTICKMNRLYRISEIBLECTURET",
  "IGWKPHESISPETEACNODOTCOKYORIDGE",
  "NBEICARRGENIFNGHEMELAHSAHCTAMEI",
  "EJRNNTINALALDYNEHPSYCXTORDYHIDN",
  "DEPHAGEBURETOWRFRANIMSLPHGMUFFY",
];

export const WORD_BANK = [
  "catecholamine",
  "cellular",
  "respire",
  "codon",
  "lipid",
  "gland",
  "polypeptides",
  "pore",
  "duct",
  "chain",
  "cholesterol",
  "lipoprotein",
  "sulfur",
];

// The template strand in codons, read 3′ to 5′.
export const TEMPLATE = "CTT GGA TAA TTA CTT GGA GTA GCA TAA TTA CTT".split(" ");
