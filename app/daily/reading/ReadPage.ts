import { notFound } from "next/navigation";

// What the reading pages share.
export class ReadPage {
  // A number from the address, or the 404 page.
  static number(text: string): number {
    if (!/^[1-9]\d{0,8}$/.test(text)) notFound();
    return Number(text);
  }
}
