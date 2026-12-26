import { redirect } from "next/navigation";

// The section opens on its first view.
export default function Page() {
  redirect("/daily/words/chapter");
}
