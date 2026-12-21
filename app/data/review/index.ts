import { Card } from "app/review/ReviewStore";
import anth0100 from "./anth-0100.json";
import biol0210 from "./biol-0210.json";
import csci1230 from "./csci-1230.json";
import csci1670 from "./csci-1670.json";

export class ReviewCards {
  static readonly all: Card[] = [
    ...anth0100,
    ...biol0210,
    ...csci1230,
    ...csci1670,
  ];

  static forNote(note: string): Card[] {
    return ReviewCards.all.filter((card) => card.note === note);
  }
}
