"use client";

import { useRouter } from "next/navigation";
import { ReviewUser } from "./ReviewUser";

export default function SignOut({ name }: { name: string }) {
  const router = useRouter();
  const leave = async () => {
    await ReviewUser.logout();
    router.refresh();
  };
  return (
    <p className="mt-10 text-sm text-neutral-500">
      Signed in as {name}.{" "}
      <button className="underline hover:text-neutral-900" onClick={leave}>
        Sign out
      </button>
    </p>
  );
}
