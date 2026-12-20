import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Blobs } from "@/shared/components/ui/blobs";

/** Shared frame for login, sign-up and password recovery. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  wide = false,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  return (
    <main
      id="main"
      className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-brand-50/60 to-white px-5 py-12"
    >
      <Blobs />

      <div className={wide ? "w-full max-w-2xl" : "w-full max-w-md"}>
        <Link href="/" className="mx-auto mb-7 flex w-fit items-center gap-2.5 rounded-control">
          <Image
            src="/bloodlink-logo.png"
            alt=""
            width={48}
            height={48}
            priority
            className="h-12 w-12 object-contain"
          />
          <span className="text-xl font-extrabold tracking-tight text-brand-700">
            Blood Link
          </span>
        </Link>

        <div className="rounded-blob bg-white p-6 shadow-clay-lg ring-1 ring-brand-100 sm:p-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-ink-soft">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>

        {footer && <div className="mt-6 text-center text-ink-soft">{footer}</div>}
      </div>
    </main>
  );
}
