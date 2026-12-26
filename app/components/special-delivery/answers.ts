import "server-only";
import { ANSWER_DRAWINGS as drawings } from "./answer-drawings";
import { STEPS, type Reveal, type StepId } from "./data";

type Answer = { accepts: string[]; reveal: Reveal };

// Checks guesses on the server, so the answers never reach the page source.
export class Answers {
  private static readonly hangman = "dihydroxyphenylalanine";

  // Accepted answers are lowercase letters only.
  private static readonly all: Record<StepId, Answer> = {
    combine: {
      accepts: ["tyrosine", "ltyrosine"],
      reveal: {
        name: "Tyrosine",
        drawing: drawings.tyrosine,
        enzyme: "tyrosine hydroxylase",
      },
    },
    search: {
      accepts: [
        "dopa",
        "ldopa",
        "levodopa",
        "dihydroxyphenylalanine",
        "ldihydroxyphenylalanine",
      ],
      reveal: {
        name: "L-DOPA",
        drawing: drawings.dopa,
        enzyme: "DOPA decarboxylase",
      },
    },
    swag: {
      accepts: ["dopamine"],
      reveal: {
        name: "Dopamine",
        drawing: drawings.dopamine,
        moves: "transport into a secretory vesicle",
        enzyme: "dopamine β‑hydroxylase",
      },
    },
    peptide: {
      accepts: ["norepinephrine"],
      reveal: {
        name: "Norepinephrine",
        drawing: drawings.norepinephrine,
        moves: "some stays in storage, and the rest leaves the vesicle",
        enzyme: "phenylethanolamine N‑methyltransferase",
      },
    },
    strand: {
      accepts: ["epinephrine"],
      reveal: {
        name: "Epinephrine",
        drawing: drawings.epinephrine,
        moves: "transport back into the vesicle",
      },
    },
    energy: {
      accepts: ["atp"],
      reveal: {
        name: "ATP",
        riddle: "What might you get when you’re chased by a bear?",
      },
    },
    riddle: {
      accepts: ["adrenalinerush", "anadrenalinerush", "adrenaline"],
      reveal: {
        name: "Adrenaline rush",
        ending:
          "Adrenaline is another name for epinephrine. Your adrenal glands make it from tyrosine in the same four reactions, and a scare releases it into your blood.",
      },
    },
  };

  static check(step: string, guess: string): Reveal | null {
    const id = STEPS.find((s) => s === step);
    if (!id) return null;
    const { accepts, reveal } = Answers.all[id];
    const letters = guess.toLowerCase().replace(/[^a-z]/g, "");
    return accepts.includes(letters) ? reveal : null;
  }

  // The places in the hangman word that hold a letter.
  static places(letter: string): number[] {
    return Answers.hangman
      .split("")
      .flatMap((ch, i) => (ch === letter ? [i] : []));
  }
}
