import { Session } from "app/daily/Session";
import { NovelError } from "./NovelSource";

// What the reading routes share. Checks who is signed in and turns a
// NovelError into a message for the reader.
export class ReadRoute {
  static async run(work: (pin: string) => Promise<object>) {
    const session = await Session.current();
    if (!session) {
      return Response.json({ error: "Sign in again." }, { status: 401 });
    }
    try {
      return Response.json(await work(session.pin));
    } catch (e) {
      if (!(e instanceof NovelError)) throw e;
      return Response.json({ error: e.message }, { status: 400 });
    }
  }
}
