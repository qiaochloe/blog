"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { CLUE_DRAWINGS } from "./clue-drawings";
import { STEPS, type Reveal, type StepId } from "./data";
import { EnergyStep, Store } from "./EnergyStep";
import { PeptideStep, StrandStep } from "./LetterSteps";
import { AnswerBox, Arrow, Molecule, Puzzle, Vesicle, type Check } from "./parts";
import { Game, type Progress } from "./progress";
import { SearchStep } from "./SearchStep";

const HINTS: Record<StepId, ReactNode[]> = {
  combine: [
    "The first structure is alanine. The second is phenol.",
    "The answer is also an amino acid.",
  ],
  search: [
    "The marked words draw something across the grid.",
    "Hangman gives the long name. The word search gives the short one.",
  ],
  swag: ["What is another word for swaggy?", "NH₂ is an amine group."],
  peptide: [
    "Every amino acid has a one letter code. The O is already a letter.",
    <Image
      key="chart"
      src="/special-delivery/amino-acids.png"
      width={908}
      height={756}
      alt="The 20 amino acids with their structures and one letter codes"
      className="h-auto w-full"
    />,
  ],
  strand: [
    "This is a DNA template strand. Pair each base to write the mRNA, with U in place of T. Then translate each codon.",
    <Image
      key="chart"
      src="/special-delivery/codon-chart.png"
      width={650}
      height={640}
      alt="A codon wheel, read from the center outward"
      className="mx-auto h-auto w-full max-w-md"
    />,
  ],
  energy: ["Which base pairs with U?", "Each clue gives one letter."],
  riddle: [
    "The answer is two words.",
    "You’d be using the molecules synthesized in this puzzle!",
  ],
};

// Solved puzzles show their molecule, so the page ends as the full pathway.
export function SpecialDelivery() {
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => setProgress(Game.load()), []);
  useEffect(() => {
    if (progress) Game.save(progress);
  }, [progress]);

  if (!progress) return null;

  const { solved } = progress;
  const stored = Boolean(solved.energy) && Store.done(progress.placed);
  const update = (change: (p: Progress) => Partial<Progress>) =>
    setProgress((p) => p && { ...p, ...change(p) });

  const checkFor =
    (id: StepId): Check =>
    async (guess) => {
      const { reveal } = await Game.ask({ step: id, guess });
      if (reveal) update((p) => ({ solved: { ...p.solved, [id]: reveal } }));
      return Boolean(reveal);
    };

  const step = (id: StepId, body: (check: Check) => ReactNode) => {
    const reveal = solved[id];
    return (
      <Puzzle number={STEPS.indexOf(id) + 1} hints={reveal ? [] : HINTS[id]}>
        {body(reveal ? null : checkFor(id))}
        {reveal && <Result reveal={reveal} />}
      </Puzzle>
    );
  };

  return (
    <div className="my-8">
      {step("combine", (check) => (
        <>
          <div>Combine the structures. The name of the result is your answer.</div>
          <div className="flex items-center justify-center gap-6 py-4 sm:gap-12">
            <Molecule drawing={CLUE_DRAWINGS.alanine} label="First structure" scale={1.5} />
            <span className="text-2xl">+</span>
            <Molecule drawing={CLUE_DRAWINGS.phenol} label="Second structure" scale={1.5} />
          </div>
          <AnswerBox check={check} />
        </>
      ))}
      <Arrow label={solved.combine?.enzyme} />

      {solved.combine &&
        step("search", (check) => (
          <SearchStep progress={progress} update={update} check={check} />
        ))}
      <Arrow label={solved.search?.enzyme} />

      {solved.search &&
        step("swag", (check) => (
          <>
            <div className="py-4 text-center text-2xl">
              a swaggy NH<sub>2</sub>
            </div>
            <AnswerBox check={check} />
          </>
        ))}
      <Arrow label={solved.swag?.moves} />

      {solved.swag && (
        <Vesicle>
          <div className="text-center">{solved.swag.name}</div>
          <Arrow label={solved.swag.enzyme} />
          {step("peptide", (check) => (
            <PeptideStep
              cells={progress.peptide}
              onChange={(peptide) => update(() => ({ peptide }))}
              check={check}
            />
          ))}
        </Vesicle>
      )}

      {solved.peptide && (
        <>
          <Arrow label={solved.peptide.moves} />
          <div className="text-center">{solved.peptide.name}</div>
          <Arrow label={solved.peptide.enzyme} />
          {step("strand", (check) => (
            <StrandStep
              mrna={progress.mrna}
              protein={progress.protein}
              onMrna={(mrna) => update(() => ({ mrna }))}
              onProtein={(protein) => update(() => ({ protein }))}
              check={check}
            />
          ))}
        </>
      )}

      {solved.strand && (
        <>
          <Arrow label={solved.strand.moves} />
          <Vesicle>
            {step("energy", (check) => (
              <EnergyStep check={check} />
            ))}
            {solved.energy && (
              <Store.Board
                placed={progress.placed}
                onChange={(placed) => update(() => ({ placed }))}
              />
            )}
          </Vesicle>
        </>
      )}

      {stored && (
        <div className="mt-10">
          {step("riddle", (check) => (
            <>
              <div>{solved.energy?.riddle}</div>
              <AnswerBox check={check} />
            </>
          ))}
        </div>
      )}

      {Object.keys(solved).length > 0 && (
        <button
          type="button"
          className="mt-10 cursor-pointer text-sm text-neutral-600 hover:text-neutral-900 hover:underline"
          onClick={() => window.confirm("Erase your progress?") && setProgress(Game.empty)}
        >
          Start over
        </button>
      )}
    </div>
  );
}

function Result({ reveal }: { reveal: Reveal }) {
  return (
    <div className="flex flex-col items-center gap-2" aria-live="polite">
      {reveal.drawing && (
        <Molecule drawing={reveal.drawing} label={`Structure of ${reveal.name}`} scale={1.5} />
      )}
      <div className="font-semibold tracking-tight">{reveal.name}</div>
      {reveal.ending && <div className="mt-2 text-center">{reveal.ending}</div>}
    </div>
  );
}
