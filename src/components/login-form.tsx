"use client";

import { signIn } from "next-auth/react";
import { KeyRound, LogIn } from "lucide-react";
import { buttonClass, inputClass, secondaryButtonClass } from "@/components/ui";

export function LoginForm({ devLoginEnabled, microsoftEnabled }: { devLoginEnabled: boolean; microsoftEnabled: boolean }) {
  return (
    <div className="w-full max-w-md rounded-lg border border-line bg-panel p-6 shadow-glow">
      <div className="mb-6">
        <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-md bg-blue/15 text-blue">
          <KeyRound className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-semibold text-ink">CCHC resource dashboard</h1>
        <p className="mt-2 text-sm text-muted">Sign in with your internal account to view project, resource, and hours data.</p>
      </div>
      <div className="grid gap-3">
        <button
          type="button"
          className={buttonClass}
          disabled={!microsoftEnabled}
          onClick={() => signIn("azure-ad", { redirectTo: "/dashboard" })}
        >
          <LogIn className="h-4 w-4" />
          Sign in with Microsoft
        </button>
        {devLoginEnabled ? (
          <form
            className="grid gap-3 border-t border-line pt-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              signIn("credentials", {
                email: String(form.get("email") ?? ""),
                name: String(form.get("name") ?? ""),
                redirectTo: "/dashboard"
              });
            }}
          >
            <input className={inputClass} name="email" type="email" defaultValue="admin@cchc.local" aria-label="Development email" />
            <input className={inputClass} name="name" type="text" defaultValue="CCHC Admin" aria-label="Development name" />
            <button type="submit" className={secondaryButtonClass}>
              Development login
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
