"use client";

import { useRouter } from "next/navigation";
import { IconPill } from "@/components/ui";
import { IcLogout } from "@/lib/icons";

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await fetch("/api/auth/sign-out", { method: "POST" });
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      aria-label="Sign out"
      style={{
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        color: "inherit"
      }}
    >
      <IconPill>
        <IcLogout size={16} />
      </IconPill>
    </button>
  );
}
