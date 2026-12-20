import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/shared/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-brand-50/60 to-white px-5 py-16 text-center"
    >
      <Image
        src="/bloodlink-logo.png"
        alt=""
        width={120}
        height={120}
        className="h-28 w-28 object-contain"
      />
      <p className="mt-6 text-sm font-bold uppercase tracking-widest text-brand-600">
        404
      </p>
      <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-ink">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-4 max-w-md text-ink-soft">
        The link may be broken, or the request you were looking for has already been
        fulfilled.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/" size="lg">
          Back to home
        </ButtonLink>
        <ButtonLink href="/dashboard/requests" size="lg" variant="secondary">
          See open requests
        </ButtonLink>
      </div>
    </main>
  );
}
