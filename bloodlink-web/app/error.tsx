"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Button, ButtonLink } from "@/shared/components/ui/button";

/**
 * Catches render errors anywhere below the root layout. Shows a recovery path
 * rather than a blank page, and never prints the raw error to the user — the
 * digest is enough to find it in server logs.
 */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col items-center justify-center bg-white px-5 py-16 text-center"
    >
      <span className="inline-flex size-14 items-center justify-center rounded-blob bg-brand-50 text-brand-600">
        <AlertCircle className="size-7" aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-balance text-3xl font-extrabold tracking-tight text-ink">
        Something went wrong
      </h1>
      <p className="mt-4 max-w-md text-ink-soft">
        This is on us, not you. Try again — if it keeps happening, please get in touch so
        we can fix it.
      </p>
      {error.digest && (
        <p className="mt-3 text-sm text-ink-soft">
          Reference: <code className="font-mono">{error.digest}</code>
        </p>
      )}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <ButtonLink href="/" size="lg" variant="secondary">
          Back to home
        </ButtonLink>
      </div>
    </main>
  );
}
