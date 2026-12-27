"use client";

import { CLUE_DRAWINGS } from "./clue-drawings";
import { TEMPLATE } from "./data";
import { LetterForm, LetterCell, Molecule, type Check } from "./parts";

type Cells = string[];

const { asparagine, chain } = CLUE_DRAWINGS;
const RESIDUES = chain.centers.length + 1;

// One amino acid, the letter O, then a peptide. Each residue has a box below it.
export function PeptideStep({
  cells,
  onChange,
  check,
}: {
  cells: Cells;
  onChange: (cells: Cells) => void;
  check: Check;
}) {
  const box = (i: number, center: number, width: number) => (
    <div
      key={i}
      className="absolute bottom-0 w-6 -translate-x-1/2"
      style={{ left: `${(center / width) * 100}%` }}
    >
      <LetterCell.Input
        value={cells[i]}
        // The O is printed and is no amino acid code, so the full word can be typed.
        skip="O"
        label={`Letter for amino acid ${i + 1}`}
        onChange={(text) => onChange(LetterCell.set(cells, i, text))}
      />
    </div>
  );

  return (
    <LetterForm
      guess={`${cells[0]}O${cells.slice(1).join("")}`}
      ready={LetterCell.filled(cells, RESIDUES)}
      check={check}
    >
      <div data-row className="flex flex-col gap-6 overflow-x-auto">
        <div className="flex items-end gap-4">
          <div className="relative pb-10">
            <Molecule drawing={asparagine} label="An amino acid" />
            {box(0, asparagine.centers[0], asparagine.width)}
          </div>
          <span className="font-mono text-2xl leading-8">O</span>
        </div>
        <div className="relative min-w-[31rem] pb-10">
          <Molecule drawing={chain} label="A peptide of 12 amino acids" />
          {chain.centers.map((x, i) => box(i + 1, x, chain.width))}
        </div>
      </div>
    </LetterForm>
  );
}

// The first row of boxes is scratch space, and only the last row is checked.
export function StrandStep({
  mrna,
  protein,
  onMrna,
  onProtein,
  check,
}: {
  mrna: Cells;
  protein: Cells;
  onMrna: (cells: Cells) => void;
  onProtein: (cells: Cells) => void;
  check: Check;
}) {
  const row = (cells: Cells, size: number, name: string, onChange: (cells: Cells) => void) =>
    TEMPLATE.map((_, i) => (
      <LetterCell.Input
        key={i}
        value={cells[i]}
        size={size}
        label={`${name} ${i + 1}`}
        onChange={(text) => onChange(LetterCell.set(cells, i, text))}
      />
    ));
  const columns = {
    gridTemplateColumns: `1rem repeat(${TEMPLATE.length}, minmax(0, 1fr)) 1rem`,
  };

  return (
    <LetterForm
      guess={protein.join("")}
      ready={LetterCell.filled(protein, TEMPLATE.length)}
      check={check}
    >
      <div className="overflow-x-auto">
        <div className="grid min-w-[34rem] gap-1 text-center font-mono" style={columns}>
          <span className="text-sm leading-6 text-neutral-500">3′</span>
          {TEMPLATE.map((codon, i) => (
            <span key={i}>{codon}</span>
          ))}
          <span className="text-sm leading-6 text-neutral-500">5′</span>
          <div data-row className="contents">
            <span />
            {row(mrna, 3, "Codon", onMrna)}
            <span />
          </div>
          <div data-row className="contents">
            <span />
            {row(protein, 1, "Letter", onProtein)}
            <span />
          </div>
        </div>
      </div>
    </LetterForm>
  );
}
